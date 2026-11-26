import React from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { FiHome, FiLock } from 'react-icons/fi';
import { authService } from '../../services';
import toast from 'react-hot-toast';

const schema = Yup.object().shape({
  newPassword: Yup.string().min(8, 'Password must be at least 8 characters').required('New password is required'),
  confirmPassword: Yup.string().oneOf([Yup.ref('newPassword'), null], 'Passwords must match').required('Confirm password'),
});

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const handleSubmit = async (values, { setSubmitting }) => {
    if (!token) {
      toast.error('Invalid or missing reset token');
      setSubmitting(false);
      return;
    }
    try {
      await authService.resetPassword(token, values.newPassword);
      toast.success('Password reset successfully! Please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to reset password');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="card max-w-md w-full p-8">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-gradient-brand rounded-xl flex items-center justify-center">
              <FiHome className="text-white" size={20} />
            </div>
            <span className="font-bold text-2xl gradient-text">Escape Rentals</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Set New Password</h1>
          <p className="text-gray-500 text-sm mt-1">Choose a strong password for your account</p>
        </div>

        <Formik initialValues={{ newPassword: '', confirmPassword: '' }} validationSchema={schema} onSubmit={handleSubmit}>
          {({ isSubmitting, errors, touched }) => (
            <Form className="space-y-4">
              <div>
                <label className="form-label">New Password</label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-3.5 text-gray-400" />
                  <Field name="newPassword" type="password" placeholder="Min 8 characters"
                    className={`input-field pl-10 ${errors.newPassword && touched.newPassword ? 'input-error' : ''}`} />
                </div>
                <ErrorMessage name="newPassword" component="p" className="text-red-500 text-xs mt-1" />
              </div>

              <div>
                <label className="form-label">Confirm Password</label>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-3.5 text-gray-400" />
                  <Field name="confirmPassword" type="password" placeholder="Re-enter password"
                    className={`input-field pl-10 ${errors.confirmPassword && touched.confirmPassword ? 'input-error' : ''}`} />
                </div>
                <ErrorMessage name="confirmPassword" component="p" className="text-red-500 text-xs mt-1" />
              </div>

              <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
                {isSubmitting ? 'Resetting...' : 'Reset Password'}
              </button>
            </Form>
          )}
        </Formik>
      </div>
    </div>
  );
};

export default ResetPasswordPage;
