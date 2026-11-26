import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { FiHome, FiMail, FiLock } from 'react-icons/fi';
import { loginUser } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

const loginSchema = Yup.object().shape({
  email: Yup.string().email('Invalid email address').required('Email is required'),
  password: Yup.string().required('Password is required'),
});

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);

  const handleSubmit = async (values) => {
    const res = await dispatch(loginUser(values));
    if (loginUser.fulfilled.match(res)) {
      toast.success('Welcome back!');
      const role = res.payload.user?.role;
      if (role === 'ROLE_ADMIN') navigate('/admin');
      else if (role === 'ROLE_HOST') navigate('/host');
      else navigate('/dashboard');
    } else {
      toast.error(res.payload || 'Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="card max-w-md w-full p-8">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-10 h-10 bg-gradient-brand rounded-xl flex items-center justify-center">
              <FiHome className="text-white" size={20} />
            </div>
            <span className="font-bold text-2xl gradient-text">Escape Rentals</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Welcome back</h1>
          <p className="text-gray-500 text-sm mt-1">Sign in to your account to continue</p>
        </div>

        <Formik initialValues={{ email: '', password: '' }} validationSchema={loginSchema} onSubmit={handleSubmit}>
          {({ errors, touched }) => (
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

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="form-label mb-0">Password</label>
                  <Link to="/forgot-password" className="text-xs text-brand-blue hover:underline font-medium">
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <FiLock className="absolute left-3.5 top-3.5 text-gray-400" />
                  <Field
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    className={`input-field pl-10 ${errors.password && touched.password ? 'input-error' : ''}`}
                  />
                </div>
                <ErrorMessage name="password" component="p" className="text-red-500 text-xs mt-1" />
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-3">
                {loading ? 'Signing in...' : 'Sign In'}
              </button>
            </Form>
          )}
        </Formik>

        <div className="mt-6 text-center text-sm text-gray-600">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-brand-blue font-semibold hover:underline">
            Create an account
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
