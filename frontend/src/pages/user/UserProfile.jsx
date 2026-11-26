import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { FiSave, FiCamera, FiLock } from 'react-icons/fi';
import DashboardLayout from '../../components/layout/DashboardLayout';
import { userNavItems, hostNavItems } from '../../utils/navItems';
import { userService } from '../../services';
import { updateUser } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

const profileSchema = Yup.object().shape({
  firstName: Yup.string().required('Required'),
  lastName: Yup.string().required('Required'),
  phone: Yup.string(),
  businessName: Yup.string(),
  businessDescription: Yup.string(),
});

const passwordSchema = Yup.object().shape({
  currentPassword: Yup.string().required('Current password required'),
  newPassword: Yup.string().min(8, 'At least 8 characters').required('New password required'),
  confirmPassword: Yup.string().oneOf([Yup.ref('newPassword')], 'Passwords must match').required('Required'),
});

const UserProfile = () => {
  const { user } = useSelector(s => s.auth);
  const dispatch = useDispatch();
  const [imageLoading, setImageLoading] = useState(false);

  const handleProfileSave = async (values, { setSubmitting }) => {
    try {
      const res = await userService.updateProfile(values);
      dispatch(updateUser(res.data.data));
      toast.success('Profile updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordChange = async (values, { setSubmitting, resetForm }) => {
    try {
      await userService.changePassword({ currentPassword: values.currentPassword, newPassword: values.newPassword });
      toast.success('Password changed successfully!');
      resetForm();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageLoading(true);
    try {
      const res = await userService.uploadProfileImage(file);
      dispatch(updateUser({ profileImage: res.data.data.profileImage }));
      toast.success('Profile photo updated!');
    } catch {
      toast.error('Image upload failed');
    } finally {
      setImageLoading(false);
    }
  };

  const navItems = user?.role === 'ROLE_HOST' ? hostNavItems : userNavItems;

  return (
    <DashboardLayout navItems={userNavItems} title="My Profile">
      <div className="max-w-2xl space-y-6">
        {/* Avatar */}
        <div className="card p-6 flex items-center gap-6">
          <div className="relative flex-shrink-0">
            {user?.profileImage ? (
              <img src={user.profileImage} className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-lg" />
            ) : (
              <div className="w-20 h-20 bg-gradient-brand rounded-full flex items-center justify-center text-white font-bold text-2xl border-4 border-white shadow-lg">
                {user?.firstName?.[0]}{user?.lastName?.[0]}
              </div>
            )}
            <label className="absolute -bottom-1 -right-1 w-8 h-8 bg-brand-blue rounded-full flex items-center justify-center cursor-pointer hover:bg-blue-700 shadow">
              {imageLoading ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                : <FiCamera className="text-white" size={15} />}
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} disabled={imageLoading} />
            </label>
          </div>
          <div>
            <p className="text-xl font-bold text-gray-900">{user?.firstName} {user?.lastName}</p>
            <p className="text-gray-500 text-sm">{user?.email}</p>
            <span className="badge-info text-xs mt-1 inline-block">{user?.role?.replace('ROLE_', '')}</span>
          </div>
        </div>

        {/* Profile Form */}
        <div className="card p-6">
          <h2 className="section-title mb-5">Personal Information</h2>
          <Formik
            initialValues={{
              firstName: user?.firstName || '',
              lastName: user?.lastName || '',
              phone: user?.phone || '',
              businessName: user?.businessName || '',
              businessDescription: user?.businessDescription || '',
            }}
            validationSchema={profileSchema}
            onSubmit={handleProfileSave}
            enableReinitialize
          >
            {({ isSubmitting, errors, touched }) => (
              <Form className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">First Name</label>
                    <Field name="firstName" className={`input-field ${errors.firstName && touched.firstName ? 'input-error' : ''}`} />
                    <ErrorMessage name="firstName" component="p" className="text-red-500 text-xs mt-1" />
                  </div>
                  <div>
                    <label className="form-label">Last Name</label>
                    <Field name="lastName" className={`input-field ${errors.lastName && touched.lastName ? 'input-error' : ''}`} />
                    <ErrorMessage name="lastName" component="p" className="text-red-500 text-xs mt-1" />
                  </div>
                </div>
                <div>
                  <label className="form-label">Phone Number</label>
                  <Field name="phone" className="input-field" />
                </div>
                {user?.role === 'ROLE_HOST' && (
                  <>
                    <div>
                      <label className="form-label">Business Name</label>
                      <Field name="businessName" className="input-field" placeholder="Your hosting business or brand name" />
                    </div>
                    <div>
                      <label className="form-label">Business Description</label>
                      <Field as="textarea" name="businessDescription" rows={3} className="input-field resize-none" placeholder="Tell guests about yourself..." />
                    </div>
                  </>
                )}
                <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2">
                  <FiSave size={16} /> {isSubmitting ? 'Saving...' : 'Save Changes'}
                </button>
              </Form>
            )}
          </Formik>
        </div>

        {/* Change Password */}
        <div className="card p-6">
          <h2 className="section-title mb-5 flex items-center gap-2"><FiLock size={18} /> Change Password</h2>
          <Formik
            initialValues={{ currentPassword: '', newPassword: '', confirmPassword: '' }}
            validationSchema={passwordSchema}
            onSubmit={handlePasswordChange}
          >
            {({ isSubmitting, errors, touched }) => (
              <Form className="space-y-4">
                <div>
                  <label className="form-label">Current Password</label>
                  <Field name="currentPassword" type="password" className={`input-field ${errors.currentPassword && touched.currentPassword ? 'input-error' : ''}`} />
                  <ErrorMessage name="currentPassword" component="p" className="text-red-500 text-xs mt-1" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">New Password</label>
                    <Field name="newPassword" type="password" className={`input-field ${errors.newPassword && touched.newPassword ? 'input-error' : ''}`} />
                    <ErrorMessage name="newPassword" component="p" className="text-red-500 text-xs mt-1" />
                  </div>
                  <div>
                    <label className="form-label">Confirm New Password</label>
                    <Field name="confirmPassword" type="password" className={`input-field ${errors.confirmPassword && touched.confirmPassword ? 'input-error' : ''}`} />
                    <ErrorMessage name="confirmPassword" component="p" className="text-red-500 text-xs mt-1" />
                  </div>
                </div>
                <button type="submit" disabled={isSubmitting} className="btn-primary flex items-center gap-2">
                  <FiLock size={16} /> {isSubmitting ? 'Changing...' : 'Change Password'}
                </button>
              </Form>
            )}
          </Formik>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default UserProfile;
