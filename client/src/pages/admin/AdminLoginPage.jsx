import React, { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Lock, ShieldCheck, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../../context/ToastContext';
import { getErrorMessage } from '../../services/api';
import BrandLogo from '../../components/common/BrandLogo';
import SeoHead from '../../components/seo/SeoHead';

const AdminLoginPage = () => {
  const { admin, login } = useAuth();
  const { settings } = useSite();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (admin) {
    return <Navigate to="/admin/dashboard" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
      toast.success('Welcome back to the Editorial Console.', 'Signed In');
      navigate('/admin/dashboard', { replace: true });
    } catch (err) {
      const msg = getErrorMessage(err, 'Invalid credentials.');
      setError(msg);
      toast.error(msg, 'Sign-In Failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <SeoHead title="Editorial Console Sign In" noindex />
      <div className="min-h-screen bg-[#F7F6F3] flex flex-col justify-center px-4 py-12 relative overflow-hidden">
        <img
          src="https://res.cloudinary.com/fhbxjf3n/image/upload/f_auto,q_auto,c_limit,w_1600/v1797627715/research-platform/homepage/1797627714871-c131072dd5-about_research_lab_1797627549384.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-[0.14] grayscale"
        />
        

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="max-w-md w-full mx-auto relative z-10"
        >
          <div className="flex justify-center mb-7">
            <BrandLogo logoUrl={settings?.logoUrl} orgName="Meridian Press" subtitle="Editorial Console" size="login" />
          </div>

          <div className="bg-[#FFFFFF] rounded-[2rem] p-8 sm:p-10 shadow-editorial">
            <div className="flex items-center gap-3 text-[#17191D] mb-1.5">
              <div className="w-9 h-9 rounded-xl bg-[#EEEDE9] flex items-center justify-center">
                <Lock className="w-4 h-4 text-[#256FA3]" />
              </div>
              <h1 className="text-2xl font-semibold">Admin Sign In</h1>
            </div>
            <p className="text-xs font-normal text-[#777777] mb-6">
              Restricted to authorized editorial administrators. Public registration is disabled.
            </p>

            {error && (
              <div className="mb-4 p-3 rounded-2xl bg-rose-100/85 text-rose-900 text-xs font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                  Editorial Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                  placeholder="admin@meridianresearch.org"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                  placeholder="••••••••••••"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-accent w-full py-3 rounded-full text-sm font-medium disabled:opacity-60"
              >
                {submitting ? 'Authenticating...' : 'Sign In to Dashboard'}
              </button>
            </form>

            <div className="mt-6 pt-3 flex items-center justify-between text-xs text-[#777777]">
              <span className="inline-flex items-center gap-1 text-[#256FA3] font-medium">
                <ShieldCheck className="w-3.5 h-3.5" /> HTTP-Only JWT Session
              </span>
              <Link to="/" className="inline-flex items-center gap-1 text-[#17191D] font-medium hover:underline">
                <ArrowLeft className="w-3.5 h-3.5" /> Public Site
              </Link>
            </div>
          </div>
        </motion.div>
      </div>
    </>
  );
};

export default AdminLoginPage;
