import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { FiUpload, FiX, FiSave, FiArrowLeft } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { hostNavItems } from '../../utils/navItems';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { propertyService, categoryService, amenityService } from '../../services';
import toast from 'react-hot-toast';

const schema = Yup.object().shape({
  title: Yup.string().required('Title is required'),
  description: Yup.string().required('Description is required'),
  address: Yup.string().required('Address is required'),
  city: Yup.string().required('City is required'),
  state: Yup.string().required('State is required'),
  country: Yup.string().required('Country is required'),
  pricePerNight: Yup.number().positive('Must be positive').required('Price is required'),
  maxGuests: Yup.number().positive().integer().required('Max guests is required'),
});

const HostPropertyForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = !!id;

  const [property, setProperty] = useState(null);
  const [categories, setCategories] = useState([]);
  const [amenities, setAmenities] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);

  useEffect(() => {
    Promise.all([
      categoryService.getAll(),
      amenityService.getAll(),
      isEdit ? propertyService.getById(id) : Promise.resolve(null),
    ]).then(([cRes, aRes, pRes]) => {
      setCategories(cRes.data.data || []);
      setAmenities(aRes.data.data || []);
      if (pRes) setProperty(pRes.data.data);
    }).finally(() => setLoading(false));
  }, [id]);

  const handleImageSelect = (e) => {
    const files = Array.from(e.target.files);
    setImageFiles(prev => [...prev, ...files]);
    files.forEach(file => {
      const reader = new FileReader();
      reader.onloadend = () => setImagePreviews(prev => [...prev, reader.result]);
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (idx) => {
    setImageFiles(prev => prev.filter((_, i) => i !== idx));
    setImagePreviews(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (values) => {
    setSubmitting(true);
    try {
      const payload = {
        ...values,
        pricePerNight: parseFloat(values.pricePerNight),
        maxGuests: parseInt(values.maxGuests),
        bedrooms: values.bedrooms ? parseInt(values.bedrooms) : null,
        bathrooms: values.bathrooms ? parseInt(values.bathrooms) : null,
        beds: values.beds ? parseInt(values.beds) : null,
        categoryId: values.categoryId ? parseInt(values.categoryId) : null,
        amenityIds: values.amenityIds?.map(Number) || [],
        isAvailable: values.isAvailable === 'true' || values.isAvailable === true,
      };

      let saved;
      if (isEdit) {
        saved = await propertyService.update(id, payload);
      } else {
        saved = await propertyService.create(payload);
      }

      const propertyId = saved.data.data?.id;

      if (imageFiles.length > 0 && propertyId) {
        setUploadingImages(true);
        try {
          await propertyService.uploadImages(propertyId, imageFiles);
        } catch {
          toast.error('Property saved but some images failed to upload');
        } finally {
          setUploadingImages(false);
        }
      }

      toast.success(isEdit ? 'Property updated!' : 'Property submitted for review!');
      navigate('/host/properties');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <DashboardLayout navItems={hostNavItems} title={isEdit ? 'Edit Property' : 'Add Property'}>
      <div className="flex justify-center py-16"><LoadingSpinner size="lg" /></div>
    </DashboardLayout>
  );

  const initValues = {
    title: property?.title || '',
    description: property?.description || '',
    address: property?.address || '',
    city: property?.city || '',
    state: property?.state || '',
    country: property?.country || 'India',
    zipCode: property?.zipCode || '',
    pricePerNight: property?.pricePerNight || '',
    maxGuests: property?.maxGuests || 1,
    bedrooms: property?.bedrooms || '',
    bathrooms: property?.bathrooms || '',
    beds: property?.beds || '',
    categoryId: property?.category?.id || '',
    amenityIds: property?.amenities?.map(a => a.id) || [],
    isAvailable: property?.isAvailable ?? true,
  };

  return (
    <DashboardLayout navItems={hostNavItems} title={isEdit ? 'Edit Property' : 'Add New Property'}>
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-600 hover:text-gray-900 font-medium mb-5">
        <FiArrowLeft size={16} /> Back
      </button>

      <Formik initialValues={initValues} validationSchema={schema} onSubmit={handleSubmit} enableReinitialize>
        {({ values, errors, touched, setFieldValue }) => (
          <Form className="max-w-3xl space-y-6">
            {/* Basic Info */}
            <div className="card p-6 space-y-4">
              <h2 className="section-title">Basic Information</h2>
              <div>
                <label className="form-label">Property Title *</label>
                <Field name="title" placeholder="Cozy beachside villa..." className={`input-field ${errors.title && touched.title ? 'input-error' : ''}`} />
                <ErrorMessage name="title" component="p" className="text-red-500 text-xs mt-1" />
              </div>
              <div>
                <label className="form-label">Description *</label>
                <Field as="textarea" name="description" rows={5} placeholder="Describe your property in detail..." className={`input-field resize-none ${errors.description && touched.description ? 'input-error' : ''}`} />
                <ErrorMessage name="description" component="p" className="text-red-500 text-xs mt-1" />
              </div>
              <div>
                <label className="form-label">Category</label>
                <Field as="select" name="categoryId" className="input-field">
                  <option value="">Select a category</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </Field>
              </div>
            </div>

            {/* Location */}
            <div className="card p-6 space-y-4">
              <h2 className="section-title">Location</h2>
              <div>
                <label className="form-label">Street Address *</label>
                <Field name="address" className={`input-field ${errors.address && touched.address ? 'input-error' : ''}`} />
                <ErrorMessage name="address" component="p" className="text-red-500 text-xs mt-1" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">City *</label>
                  <Field name="city" className={`input-field ${errors.city && touched.city ? 'input-error' : ''}`} />
                  <ErrorMessage name="city" component="p" className="text-red-500 text-xs mt-1" />
                </div>
                <div>
                  <label className="form-label">State *</label>
                  <Field name="state" className={`input-field ${errors.state && touched.state ? 'input-error' : ''}`} />
                  <ErrorMessage name="state" component="p" className="text-red-500 text-xs mt-1" />
                </div>
                <div>
                  <label className="form-label">Country *</label>
                  <Field name="country" className={`input-field ${errors.country && touched.country ? 'input-error' : ''}`} />
                  <ErrorMessage name="country" component="p" className="text-red-500 text-xs mt-1" />
                </div>
                <div>
                  <label className="form-label">ZIP Code</label>
                  <Field name="zipCode" className="input-field" />
                </div>
              </div>
            </div>

            {/* Pricing & Capacity */}
            <div className="card p-6 space-y-4">
              <h2 className="section-title">Pricing & Capacity</h2>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Price Per Night (₹) *</label>
                  <Field type="number" name="pricePerNight" min="1" className={`input-field ${errors.pricePerNight && touched.pricePerNight ? 'input-error' : ''}`} />
                  <ErrorMessage name="pricePerNight" component="p" className="text-red-500 text-xs mt-1" />
                </div>
                <div>
                  <label className="form-label">Max Guests *</label>
                  <Field type="number" name="maxGuests" min="1" className={`input-field ${errors.maxGuests && touched.maxGuests ? 'input-error' : ''}`} />
                  <ErrorMessage name="maxGuests" component="p" className="text-red-500 text-xs mt-1" />
                </div>
                <div>
                  <label className="form-label">Bedrooms</label>
                  <Field type="number" name="bedrooms" min="0" className="input-field" />
                </div>
                <div>
                  <label className="form-label">Bathrooms</label>
                  <Field type="number" name="bathrooms" min="0" className="input-field" />
                </div>
                <div>
                  <label className="form-label">Beds</label>
                  <Field type="number" name="beds" min="0" className="input-field" />
                </div>
                <div>
                  <label className="form-label">Availability</label>
                  <Field as="select" name="isAvailable" className="input-field">
                    <option value={true}>Available</option>
                    <option value={false}>Not Available</option>
                  </Field>
                </div>
              </div>
            </div>

            {/* Amenities */}
            {amenities.length > 0 && (
              <div className="card p-6">
                <h2 className="section-title mb-4">Amenities</h2>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {amenities.map(a => (
                    <label key={a.id} className="flex items-center gap-2.5 cursor-pointer group">
                      <input
                        type="checkbox"
                        className="w-4 h-4 rounded text-brand-blue"
                        checked={values.amenityIds.includes(a.id)}
                        onChange={e => {
                          const ids = values.amenityIds;
                          if (e.target.checked) setFieldValue('amenityIds', [...ids, a.id]);
                          else setFieldValue('amenityIds', ids.filter(id => id !== a.id));
                        }}
                      />
                      <span className="text-sm text-gray-700 group-hover:text-gray-900">
                        {a.icon && <span className="mr-1">{a.icon}</span>}{a.name}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            )}

            {/* Images */}
            <div className="card p-6">
              <h2 className="section-title mb-4">Property Images</h2>
              <label className="flex flex-col items-center justify-center h-32 border-2 border-dashed border-gray-300 rounded-xl cursor-pointer hover:border-brand-blue hover:bg-blue-50/30 transition-all mb-4">
                <FiUpload className="text-gray-400 mb-2" size={24} />
                <span className="text-sm text-gray-500">Click to upload photos (JPG, PNG, WebP)</span>
                <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageSelect} />
              </label>

              {/* Existing images in edit mode */}
              {isEdit && property?.images?.length > 0 && (
                <div className="mb-4">
                  <p className="text-xs text-gray-500 mb-2 font-medium">Existing Images</p>
                  <div className="flex flex-wrap gap-3">
                    {property.images.map(img => (
                      <div key={img.id} className="relative w-20 h-16 rounded-lg overflow-hidden bg-gray-100">
                        <img src={img.imageUrl} className="w-full h-full object-cover" />
                        {img.isPrimary && (
                          <span className="absolute bottom-0 left-0 right-0 text-center text-white text-xs bg-black/50 py-0.5">Primary</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {imagePreviews.length > 0 && (
                <div>
                  <p className="text-xs text-gray-500 mb-2 font-medium">New Images to Upload</p>
                  <div className="flex flex-wrap gap-3">
                    {imagePreviews.map((src, i) => (
                      <div key={i} className="relative w-20 h-16 rounded-lg overflow-hidden bg-gray-100 group">
                        <img src={src} className="w-full h-full object-cover" />
                        <button type="button" onClick={() => removeImage(i)}
                          className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <FiX size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <button type="submit" disabled={submitting || uploadingImages} className="btn-primary flex items-center gap-2 py-3 px-8">
              <FiSave size={16} />
              {uploadingImages ? 'Uploading images...' : submitting ? 'Saving...' : isEdit ? 'Update Property' : 'Submit for Review'}
            </button>
          </Form>
        )}
      </Formik>
    </DashboardLayout>
  );
};

export default HostPropertyForm;
