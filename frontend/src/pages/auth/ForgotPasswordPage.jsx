import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { FiHome, FiMail, FiArrowLeft } from 'react-icons/fi';
import { authService } from '../../services';
import toast from 'react-hot-toast';

const schema = Yup.object().shape({
  email: Yup.string().email('Invalid email').required('Email is required'),
});

const ForgotPasswordPage = () => {
  const [sent, setSent] = useState(false);

  const handleSubmit = async (values, { setSubmitting }) => {
    try {
      await authService.forgotPassword(values.email);
      setSent(true);
      toast.success('Password reset link sent to your email');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not process request');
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
          <h1 className="text-2xl font-bold text-gray-900">Forgot Password?</h1>
          <p className="text-gray-500 text-sm mt-1">
            Enter your email and we&apos;ll send you a link to reset your password.
          </p>
        </div>

        {sent ? (
          <div className="bg-green-50 border border-green-200 rounded-xl p-5 text-center">
            <p className="text-green-800 font-medium mb-2">Check your inbox!</p>
            <p className="text-green-700 text-sm">
              We&apos;ve sent a password reset link to your email. It expires in 30 minutes.
            </p>
          </div>
        ) : (
          <Formik initialValues={{ email: '' }} validationSchema={schema} onSubmit={handleSubmit}>
            {({ isSubmitting, errors, touched }) => (
              <Form className="space-y-5">
                <div>
                  <label className="form-label">Email Address</label>
                  <div className="relative">
                    <FiMail className="absolute left-3.5 top-3.5 text-gray-400" />
                    <Field
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      className={`input-field pl-10 ${errors.email && touched.email ? 'input-error' : ''}`}
                    />
                  </div>
                  <ErrorMessage name="email" component="p" className="text-red-500 text-xs mt-1" />
                </div>

                <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3">
                  {isSubmitting ? 'Sending...' : 'Send Reset Link'}
                </button>
              </Form>
            )}
          </Formik>
        )}

        <div className="mt-6 text-center">
          <Link to="/login" className="inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900 font-medium">
            <FiArrowLeft size={16} /> Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
