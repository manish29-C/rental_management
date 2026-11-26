import React, { useEffect, useState, useCallback } from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { FiPlus, FiEdit2, FiTrash2, FiTag, FiZap } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { adminNavItems } from '../../utils/navItems';
import { categoryService, amenityService } from '../../services';
import ConfirmModal from '../../components/common/ConfirmModal';
import toast from 'react-hot-toast';

const categorySchema = Yup.object({ name: Yup.string().required('Required'), description: Yup.string(), icon: Yup.string() });
const amenitySchema = Yup.object({ name: Yup.string().required('Required'), description: Yup.string(), icon: Yup.string() });

const ItemForm = ({ initial, schema, onSubmit, onCancel, label }) => (
  <Formik initialValues={initial} validationSchema={schema} onSubmit={onSubmit} enableReinitialize>
    {({ isSubmitting, errors, touched }) => (
      <Form className="bg-gray-50 rounded-xl p-4 mb-4 space-y-3 border border-gray-200">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="form-label">Name *</label>
            <Field name="name" className={`input-field text-sm ${errors.name && touched.name ? 'input-error' : ''}`} placeholder={`${label} name`} />
            <ErrorMessage name="name" component="p" className="text-red-500 text-xs mt-1" />
          </div>
          <div>
            <label className="form-label">Icon (emoji)</label>
            <Field name="icon" className="input-field text-sm" placeholder="🏠" />
          </div>
          <div>
            <label className="form-label">Description</label>
            <Field name="description" className="input-field text-sm" placeholder="Short description" />
          </div>
        </div>
        <div className="flex gap-2">
          <button type="submit" disabled={isSubmitting} className="btn-primary text-sm py-2 px-4">
            {isSubmitting ? 'Saving...' : 'Save'}
          </button>
          <button type="button" onClick={onCancel} className="btn-secondary text-sm py-2 px-4">Cancel</button>
        </div>
      </Form>
    )}
  </Formik>
);

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [amenities, setAmenities] = useState([]);
  const [catForm, setCatForm] = useState({ show: false, editing: null });
  const [amenityForm, setAmenityForm] = useState({ show: false, editing: null });
  const [deleteModal, setDeleteModal] = useState({ open: false, type: '', item: null });

  const fetchAll = useCallback(async () => {
    try {
      const [catRes, amenRes] = await Promise.all([categoryService.getAll(), amenityService.getAll()]);
      setCategories(catRes.data.data || []);
      setAmenities(amenRes.data.data || []);
    } catch {
      toast.error('Failed to load data');
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleCategorySubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      if (catForm.editing) {
        await categoryService.update(catForm.editing.id, values);
        toast.success('Category updated!');
      } else {
        await categoryService.create(values);
        toast.success('Category created!');
      }
      resetForm();
      setCatForm({ show: false, editing: null });
      fetchAll();
    } catch {
      toast.error('Failed to save category');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAmenitySubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      if (amenityForm.editing) {
        await amenityService.update(amenityForm.editing.id, values);
        toast.success('Amenity updated!');
      } else {
        await amenityService.create(values);
        toast.success('Amenity created!');
      }
      resetForm();
      setAmenityForm({ show: false, editing: null });
      fetchAll();
    } catch {
      toast.error('Failed to save amenity');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    const { type, item } = deleteModal;
    try {
      if (type === 'category') {
        await categoryService.delete(item.id);
        toast.success('Category deleted');
      } else {
        await amenityService.delete(item.id);
        toast.success('Amenity deleted');
      }
      setDeleteModal({ open: false, type: '', item: null });
      fetchAll();
    } catch {
      toast.error('Delete failed — it may be in use by properties');
    }
  };

  const catInitial = catForm.editing
    ? { name: catForm.editing.name, description: catForm.editing.description || '', icon: catForm.editing.icon || '' }
    : { name: '', description: '', icon: '' };

  const amenityInitial = amenityForm.editing
    ? { name: amenityForm.editing.name, description: amenityForm.editing.description || '', icon: amenityForm.editing.icon || '' }
    : { name: '', description: '', icon: '' };

  return (
    <DashboardLayout navItems={adminNavItems} title="Categories & Amenities">
      <div className="space-y-8">
        {/* Categories Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FiTag className="text-blue-600" size={20} />
              <h2 className="section-title">Property Categories</h2>
            </div>
            <button
              onClick={() => setCatForm({ show: !catForm.show, editing: null })}
              className="btn-primary flex items-center gap-2 text-sm py-2"
            >
              <FiPlus size={16} /> Add Category
            </button>
          </div>

          {catForm.show && (
            <ItemForm
              label="Category"
              initial={catInitial}
              schema={categorySchema}
              onSubmit={handleCategorySubmit}
              onCancel={() => setCatForm({ show: false, editing: null })}
            />
          )}

          <div className="card overflow-hidden">
            {categories.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No categories yet. Add one above.</p>
            ) : (
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="table-header">Icon</th>
                    <th className="table-header">Name</th>
                    <th className="table-header">Description</th>
                    <th className="table-header">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {categories.map(c => (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="table-cell text-2xl">{c.icon || '🏠'}</td>
                      <td className="table-cell font-medium text-gray-900">{c.name}</td>
                      <td className="table-cell text-gray-500 text-sm">{c.description || '—'}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => { setCatForm({ show: true, editing: c }); window.scrollTo(0, 0); }}
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50"
                          >
                            <FiEdit2 size={15} />
                          </button>
                          <button
                            onClick={() => setDeleteModal({ open: true, type: 'category', item: c })}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          >
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* Amenities Section */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <FiZap className="text-purple-600" size={20} />
              <h2 className="section-title">Property Amenities</h2>
            </div>
            <button
              onClick={() => setAmenityForm({ show: !amenityForm.show, editing: null })}
              className="btn-primary flex items-center gap-2 text-sm py-2"
            >
              <FiPlus size={16} /> Add Amenity
            </button>
          </div>

          {amenityForm.show && (
            <ItemForm
              label="Amenity"
              initial={amenityInitial}
              schema={amenitySchema}
              onSubmit={handleAmenitySubmit}
              onCancel={() => setAmenityForm({ show: false, editing: null })}
            />
          )}

          <div className="card overflow-hidden">
            {amenities.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No amenities yet. Add one above.</p>
            ) : (
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="table-header">Icon</th>
                    <th className="table-header">Name</th>
                    <th className="table-header">Description</th>
                    <th className="table-header">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {amenities.map(a => (
                    <tr key={a.id} className="hover:bg-gray-50">
                      <td className="table-cell text-2xl">{a.icon || '✨'}</td>
                      <td className="table-cell font-medium text-gray-900">{a.name}</td>
                      <td className="table-cell text-gray-500 text-sm">{a.description || '—'}</td>
                      <td className="table-cell">
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => { setAmenityForm({ show: true, editing: a }); window.scrollTo(0, 0); }}
                            className="p-1.5 rounded-lg text-blue-600 hover:bg-blue-50"
                          >
                            <FiEdit2 size={15} />
                          </button>
                          <button
                            onClick={() => setDeleteModal({ open: true, type: 'amenity', item: a })}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                          >
                            <FiTrash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={deleteModal.open}
        onClose={() => setDeleteModal({ open: false, type: '', item: null })}
        onConfirm={handleDelete}
        title={`Delete ${deleteModal.type === 'category' ? 'Category' : 'Amenity'}`}
        message={`Are you sure you want to delete "${deleteModal.item?.name}"? This may affect existing properties.`}
        confirmLabel="Delete"
        confirmClass="btn-danger"
      />
    </DashboardLayout>
  );
};

export default AdminCategories;
