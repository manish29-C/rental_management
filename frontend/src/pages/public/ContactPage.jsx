import React from 'react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { FiMail, FiMessageCircle, FiSend } from 'react-icons/fi';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import { contactService } from '../../services';
import toast from 'react-hot-toast';

const schema = Yup.object().shape({
  name: Yup.string().min(2, 'Too short').required('Name is required'),
  email: Yup.string().email('Invalid email').required('Email is required'),
  subject: Yup.string().required('Subject is required'),
  message: Yup.string().min(10, 'Message too short').required('Message is required'),
});

const ContactPage = () => {
  const handleSubmit = async (values, { setSubmitting, resetForm }) => {
    try {
      await contactService.submit(values);
      toast.success("Message sent! We'll get back to you soon.");
      resetForm();
    } catch {
      toast.error('Failed to send message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="pt-24 pb-16">
        <div className="max-w-4xl mx-auto px-4">
          <div className="text-center mb-12">
            <div className="w-14 h-14 bg-gradient-brand rounded-2xl flex items-center justify-center mx-auto mb-4">
              <FiMessageCircle className="text-white" size={26} />
            </div>
            <h1 className="text-4xl font-bold text-gray-900">Contact Us</h1>
            <p className="text-gray-500 mt-2 max-w-lg mx-auto">
              Have a question or feedback? We'd love to hear from you. Send us a message and we'll respond as soon as possible.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Info */}
            <div className="space-y-6">
              <div className="card p-5">
                <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center mb-3">
                  <FiMail className="text-brand-blue" size={20} />
                </div>
                <h3 className="font-semibold text-gray-900">Email Support</h3>
                <p className="text-sm text-gray-500 mt-1">support@escaperentals.com</p>
                <p className="text-xs text-gray-400 mt-1">We reply within 24 hours</p>
              </div>
              <div className="card p-5">
                <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center mb-3">
                  <FiSend className="text-green-600" size={20} />
                </div>
                <h3 className="font-semibold text-gray-900">Anonymous Contact</h3>
                <p className="text-sm text-gray-500 mt-1">No login required. Feel free to reach out anonymously.</p>
              </div>
            </div>

            {/* Form */}
            <div className="md:col-span-2 card p-8">
              <Formik
                initialValues={{ name: '', email: '', subject: '', message: '' }}
                validationSchema={schema}
                onSubmit={handleSubmit}
              >
                {({ isSubmitting, errors, touched }) => (
                  <Form className="space-y-5">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="form-label">Your Name</label>
                        <Field name="name" placeholder="John Doe" className={`input-field ${errors.name && touched.name ? 'input-error' : ''}`} />
                        <ErrorMessage name="name" component="p" className="text-red-500 text-xs mt-1" />
                      </div>
                      <div>
                        <label className="form-label">Email</label>
                        <Field name="email" type="email" placeholder="you@example.com" className={`input-field ${errors.email && touched.email ? 'input-error' : ''}`} />
                        <ErrorMessage name="email" component="p" className="text-red-500 text-xs mt-1" />
                      </div>
                    </div>
                    <div>
                      <label className="form-label">Subject</label>
                      <Field name="subject" placeholder="How can we help?" className={`input-field ${errors.subject && touched.subject ? 'input-error' : ''}`} />
                      <ErrorMessage name="subject" component="p" className="text-red-500 text-xs mt-1" />
                    </div>
                    <div>
                      <label className="form-label">Message</label>
                      <Field as="textarea" name="message" rows={5} placeholder="Tell us more..." className={`input-field resize-none ${errors.message && touched.message ? 'input-error' : ''}`} />
                      <ErrorMessage name="message" component="p" className="text-red-500 text-xs mt-1" />
                    </div>
                    <button type="submit" disabled={isSubmitting} className="btn-primary w-full py-3 flex items-center justify-center gap-2">
                      <FiSend size={16} />
                      {isSubmitting ? 'Sending...' : 'Send Message'}
                    </button>
                  </Form>
                )}
              </Formik>
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ContactPage;
