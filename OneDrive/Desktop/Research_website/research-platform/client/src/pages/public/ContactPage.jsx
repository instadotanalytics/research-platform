import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Mail, MapPin, Phone, Send, CheckCircle2 } from 'lucide-react';
import api, { getErrorMessage } from '../../services/api';
import { useSite } from '../../context/SiteContext';
import { useToast } from '../../context/ToastContext';
import SeoHead from '../../components/seo/SeoHead';
import GlassPageHeader from '../../components/common/GlassPageHeader';
import Tilt3DCard from '../../components/ui/Tilt3DCard';
import { ScrollReveal } from '../../components/ui/MotionPrimitives';

const ContactPage = () => {
  const { settings } = useSite();
  const { toast } = useToast();
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const onSubmit = async (values) => {
    setSubmitting(true);
    setFeedback(null);
    try {
      const res = await api.post('/public/contact', values);
      setFeedback({ type: 'success', text: res.data.message });
      toast.success(res.data.message || 'Your message has been sent cleanly.', 'Message Sent');
      reset();
    } catch (err) {
      const msg = getErrorMessage(err);
      setFeedback({ type: 'error', text: msg });
      toast.error(msg, 'Failed to Send Message');
    } finally {
      setSubmitting(false);
    }
  };

  const bgVisual = settings?.gallery?.[2]?.url || settings?.hero?.bannerImageUrl || '';

  return (
    <>
      <SeoHead
        title="Contact Editorial Office"
        description="Reach the Meridian Press & Research Institute editorial desk for manuscript inquiries, institutional partnerships, or technical support."
        canonicalPath="/contact"
      />
      <GlassPageHeader
        badge="Editorial Correspondence"
        title="Contact Us"
        subtitle="For editorial inquiries, journal proposals, conference partnerships, or technical assistance, contact our office directly."
        backgroundImage={bgVisual}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-9 grid lg:grid-cols-12 gap-8">
        <ScrollReveal direction="left" className="lg:col-span-5 space-y-5">
          <Tilt3DCard maxTilt={4} className="glass-surface-strong rounded-[2rem] p-7 shadow-editorial">
            <h2 className="text-xl font-semibold text-[#17191D] mb-5">Editorial Office</h2>
            <div className="space-y-4 text-sm font-normal text-[#777777]">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EBF3FA] flex items-center justify-center shrink-0">
                  <MapPin className="w-4 h-4 text-[#256FA3]" />
                </div>
                <div>
                  <div className="font-semibold text-[#17191D]">Address</div>
                  <div>{settings?.address || '240 Scholarly Way, Suite 400, Cambridge, MA 02138, United States'}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EBF3FA] flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4 text-[#256FA3]" />
                </div>
                <div>
                  <div className="font-semibold text-[#17191D]">Email</div>
                  <div>{settings?.email || 'editorial@meridianresearch.org'}</div>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EEEDE9] flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4 text-[#256FA3]" />
                </div>
                <div>
                  <div className="font-semibold text-[#17191D]">Telephone</div>
                  <div>{settings?.phone || '+1 (617) 555-0194'}</div>
                </div>
              </div>
            </div>
          </Tilt3DCard>

          
        </ScrollReveal>

        <ScrollReveal direction="right" className="lg:col-span-7 glass-surface-strong rounded-[2rem] p-7 sm:p-9 shadow-editorial">
          <h2 className="text-2xl font-semibold text-[#17191D] mb-1">Send a Message</h2>
          <p className="text-xs font-normal text-[#777777] mb-6">
            All inquiries are logged and reviewed by our editorial staff.
          </p>

          {feedback && (
            <div
              className={`mb-5 p-4 rounded-2xl text-sm flex items-start gap-2.5 ${
                feedback.type === 'success'
                  ? 'bg-[#256FA3]/50 text-[#17191D]'
                  : 'bg-rose-100/85 text-rose-900'
              }`}
            >
              {feedback.type === 'success' && <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[#256FA3]" />}
              <span>{feedback.text}</span>
            </div>
          )}

          <form
            noValidate
            onSubmit={handleSubmit(onSubmit, () =>
              toast.error('Please fill all required contact fields properly.', 'Validation Error')
            )}
            className="space-y-4"
          >
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                  Full Name *
                </label>
                <input
                  {...register('name', { required: 'Full name is required' })}
                  className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                  placeholder="Dr. Jane Doe"
                />
                {errors.name && <p className="text-xs text-rose-700 mt-1">{errors.name.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                  Email Address *
                </label>
                <input
                  type="email"
                  {...register('email', { required: 'Email is required' })}
                  className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                  placeholder="name@example.edu"
                />
                {errors.email && <p className="text-xs text-rose-700 mt-1">{errors.email.message}</p>}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                Subject *
              </label>
              <input
                {...register('subject', { required: 'Subject is required' })}
                className="w-full px-4 py-2.5 text-sm rounded-2xl glass-input"
                placeholder="Manuscript inquiry / Journal proposal / General question"
              />
              {errors.subject && <p className="text-xs text-rose-700 mt-1">{errors.subject.message}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-[#777777] mb-1.5">
                Message *
              </label>
              <textarea
                rows={5}
                {...register('message', { required: 'Message is required' })}
                className="w-full px-4 py-3 text-sm rounded-2xl glass-input"
                placeholder="Please provide relevant details..."
              />
              {errors.message && <p className="text-xs text-rose-700 mt-1">{errors.message.message}</p>}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-accent inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-medium disabled:opacity-60"
            >
              <Send className="w-4 h-4 text-[#256FA3]" />
              {submitting ? 'Sending...' : 'Send Inquiry'}
            </button>
          </form>
        </ScrollReveal>
      </div>
    </>
  );
};

export default ContactPage;
