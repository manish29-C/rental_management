import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { FiHome, FiUser, FiMail, FiLock, FiPhone } from 'react-icons/fi';
import { registerUser } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

const registerSchema = Yup.object().shape({
  firstName: Yup.string().min(2, 'Too short').max(50).required('First name is required'),
  lastName: Yup.string().min(2, 'Too short').max(50).required('Last name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  phone: Yup.string().matches(/^[+]?[0-9]{10,15}$/, 'Enter a valid 10-15 digit phone number').required('Phone is required'),
  password: Yup.string().min(8, 'Password must be at least 8 characters').required('Password is required'),
  confirmPassword: Yup.string().oneOf([Yup.ref('password'), null], 'Passwords must match').required('Confirm password'),
  role: Yup.string().oneOf(['USER', 'HOST']).required('Role is required'),
});

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector((state) => state.auth);

  const handleSubmit = async (values) => {
    const { confirmPassword, ...payload } = values;
    const res = await dispatch(registerUser(payload));
    if (registerUser.fulfilled.match(res)) {
      toast.success('Registration successful! Please verify your email OTP.');
      navigate('/verify-otp', { state: { email: values.email } });
    } else {
      toast.error(res.payload || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4 py-12">
      <div className="card max-w-lg w-full p-8">
        <div className="text-center mb-6">
          <Link to="/" className="inline-flex items-center gap-2 mb-3">
            <div className="w-10 h-10 bg-gradient-brand rounded-xl flex items-center justify-center">
              <FiHome className="text-white" size={20} />
            </div>
            <span className="font-bold text-2xl gradient-text">Escape Rentals</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Create your account</h1>
          <p className="text-gray-500 text-sm mt-1">Join as a renter or list your properties as a host</p>
        </div>

        <Formik
          initialValues={{
            firstName: '', lastName: '', email: '', phone: '',
            password: '', confirmPassword: '', role: 'USER',
          }}
          validationSchema={registerSchema}
          onSubmit={handleSubmit}
        >
          {({ errors, touched, values, setFieldValue }) => (
            <Form className="space-y-4">
              {/* Role Selection */}
              <div>
                <label className="form-label">I want to</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { value: 'USER', label: 'Book Properties', desc: 'Find & rent stays' },
                    { value: 'HOST', label: 'Host Properties', desc: 'List & earn income' },
                  ].map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setFieldValue('role', opt.value)}
                      className={`p-3 rounded-xl border-2 text-left transition-all ${
                        values.role === opt.value
                          ? 'border-brand-blue bg-blue-50/50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <p className="font-semibold text-sm text-gray-900">{opt.label}</p>
                      <p className="text-xs text-gray-500">{opt.desc}</p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">First Name</label>
                  <div className="relative">
                    <FiUser className="absolute left-3.5 top-3.5 text-gray-400" />
                    <Field name="firstName" placeholder="John" className={`input-field pl-10 ${errors.firstName && touched.firstName ? 'input-error' : ''}`} />
                  </div>
                  <ErrorMessage name="firstName" component="p" className="text-red-500 text-xs mt-1" />
                </div>
                <div>
                  <label className="form-label">Last Name</label>
                  <Field name="lastName" placeholder="Doe" className={`input-field ${errors.lastName && touched.lastName ? 'input-error' : ''}`} />
                  <ErrorMessage name="lastName" component="p" className="text-red-500 text-xs mt-1" />
                </div>
              </div>

              <div>
                <label className="form-label">Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-3.5 top-3.5 text-gray-400" />
                  <Field name="email" type="email" placeholder="you@example.com" className={`input-field pl-10 ${errors.email && touched.email ? 'input-error' : ''}`} />
                </div>
                <ErrorMessage name="email" component="p" className="text-red-500 text-xs mt-1" />
              </div>

              <div>
                <label className="form-label">Phone Number</label>
                <div className="relative">
                  <FiPhone className="absolute left-3.5 top-3.5 text-gray-400" />
                  <Field name="phone" placeholder="+919876543210" className={`input-field pl-10 ${errors.phone && touched.phone ? 'input-error' : ''}`} />
                </div>
                <ErrorMessage name="phone" component="p" className="text-red-500 text-xs mt-1" />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="form-label">Password</label>
                  <div className="relative">
                    <FiLock className="absolute left-3.5 top-3.5 text-gray-400" />
                    <Field name="password" type="password" placeholder="Min 8 chars" className={`input-field pl-10 ${errors.password && touched.password ? 'input-error' : ''}`} />
                  </div>
                  <ErrorMessage name="password" component="p" className="text-red-500 text-xs mt-1" />
                </div>
                <div>
                  <label className="form-label">Confirm Password</label>
                  <Field name="confirmPassword" type="password" placeholder="Re-enter" className={`input-field ${errors.confirmPassword && touched.confirmPassword ? 'input-error' : ''}`} />
                  <ErrorMessage name="confirmPassword" component="p" className="text-red-500 text-xs mt-1" />
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full py-3 mt-2">
                {loading ? 'Creating account...' : 'Create Account'}
              </button>
            </Form>
          )}
        </Formik>

        <div className="mt-6 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-brand-blue font-semibold hover:underline">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
