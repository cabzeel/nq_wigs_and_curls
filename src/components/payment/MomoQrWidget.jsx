import React, { useEffect, useState, useRef } from 'react';
import api from '../../utils/api';
import { Icon } from '../ui/Icons';
import toast from 'react-hot-toast';
import './MomoQrWidget.css';

// Simple QR renderer using a free API (no npm dep needed)
const QR_API = (text, size = 220) =>
  `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}&bgcolor=FBF8F3&color=1C1410&margin=16&format=png`;

export default function MomoQrWidget({ order, onSuccess }) {
  const [qrData, setQrData]             = useState(null);
  const [uploading, setUploading]       = useState(false);
  const [uploaded, setUploaded]         = useState(false);
  const [screenshotUrl, setScreenshotUrl] = useState('');
  const [step, setStep]                 = useState('qr'); // qr | upload | done
  const fileRef = useRef(null);

  useEffect(() => {
    if (!order?._id) return;
    api.get(`/payments/momo/qr/${order._id}`)
      .then(r => setQrData(r.data))
      .catch(() => toast.error('Could not load payment QR'));
  }, [order?._id]);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { toast.error('Image must be under 5MB'); return; }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const { data } = await api.post('/upload/image', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setScreenshotUrl(data.url);
    } catch {
      toast.error('Upload failed. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmitScreenshot = async () => {
    if (!screenshotUrl) { toast.error('Please upload your payment screenshot first.'); return; }
    setUploading(true);
    try {
      await api.post(`/payments/momo/screenshot/${order._id}`, { screenshotUrl });
      setUploaded(true);
      setStep('done');
      onSuccess?.();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Submission failed');
    } finally {
      setUploading(false);
    }
  };

  if (!qrData) return (
    <div className="momo-loading">
      <Icon.Loader size={24} className="spin" />
      <span>Loading payment details...</span>
    </div>
  );

  return (
    <div className="momo-widget">
      {/* Step tabs */}
      <div className="momo-steps">
        <div className={`momo-step-tab ${step === 'qr' ? 'active' : step !== 'qr' ? 'done' : ''}`} onClick={() => step !== 'done' && setStep('qr')}>
          <span className="momo-step-tab__num">{step !== 'qr' ? <Icon.Check size={12}/> : '1'}</span>
          Scan & Pay
        </div>
        <div className="momo-step-tab__line" />
        <div className={`momo-step-tab ${step === 'upload' ? 'active' : step === 'done' ? 'done' : ''}`} onClick={() => screenshotUrl && setStep('upload')}>
          <span className="momo-step-tab__num">{step === 'done' ? <Icon.Check size={12}/> : '2'}</span>
          Upload Proof
        </div>
        <div className="momo-step-tab__line" />
        <div className={`momo-step-tab ${step === 'done' ? 'active done' : ''}`}>
          <span className="momo-step-tab__num">{step === 'done' ? <Icon.Check size={12}/> : '3'}</span>
          Confirmed
        </div>
      </div>

      {/* ── QR Step ── */}
      {step === 'qr' && (
        <div className="momo-panel">
          <div className="momo-qr-wrap">
            <div className="momo-qr-frame">
              <img
                src={QR_API(qrData.qrPayload)}
                alt="MoMo Payment QR Code"
                className="momo-qr-img"
              />
              <div className="momo-qr-corner momo-qr-corner--tl" />
              <div className="momo-qr-corner momo-qr-corner--tr" />
              <div className="momo-qr-corner momo-qr-corner--bl" />
              <div className="momo-qr-corner momo-qr-corner--br" />
            </div>
            <div className="momo-brand">
              <Icon.Phone size={14} />
              <span>MTN Mobile Money</span>
            </div>
          </div>

          <div className="momo-details">
            <div className="momo-amount">
              <span className="momo-amount__label">Amount Due</span>
              <span className="momo-amount__value">
                {new Intl.NumberFormat('fr-CM', { style: 'currency', currency: 'XAF', maximumFractionDigits: 0 }).format(qrData.amount)}
              </span>
            </div>
            <div className="momo-ref">
              <span>Order Ref</span>
              <strong>{qrData.orderNumber}</strong>
            </div>
            <div className="momo-merchant">
              <span>Pay to</span>
              <strong>{qrData.merchantNumber}</strong>
            </div>
          </div>

          <div className="momo-instructions">
            <div className="momo-instruction">
              <span className="momo-instruction__num">1</span>
              <span>Open your <strong>MTN MoMo</strong> app and tap <strong>Scan QR</strong></span>
            </div>
            <div className="momo-instruction">
              <span className="momo-instruction__num">2</span>
              <span>Scan the code above and confirm the amount</span>
            </div>
            <div className="momo-instruction">
              <span className="momo-instruction__num">3</span>
              <span>Take a <strong>screenshot</strong> of your payment confirmation</span>
            </div>
            <div className="momo-instruction">
              <span className="momo-instruction__num">4</span>
              <span>Come back here and upload it as proof of payment</span>
            </div>
          </div>

          <button className="btn btn-gold momo-cta" onClick={() => setStep('upload')}>
            I've Paid — Upload Screenshot <Icon.ArrowRight size={16} />
          </button>
        </div>
      )}

      {/* ── Upload Step ── */}
      {step === 'upload' && (
        <div className="momo-panel">
          <div className="momo-upload-area">
            <div
              className={`momo-dropzone ${screenshotUrl ? 'momo-dropzone--filled' : ''}`}
              onClick={() => fileRef.current?.click()}
            >
              {screenshotUrl ? (
                <div className="momo-preview">
                  <img src={screenshotUrl} alt="Payment screenshot preview" />
                  <div className="momo-preview__overlay">
                    <Icon.Camera size={20} />
                    <span>Change</span>
                  </div>
                </div>
              ) : (
                <div className="momo-dropzone__prompt">
                  <div className="momo-dropzone__icon">
                    <Icon.Upload size={28} />
                  </div>
                  <p className="momo-dropzone__title">Upload Payment Screenshot</p>
                  <p className="momo-dropzone__sub">JPEG or PNG · Max 5MB</p>
                </div>
              )}
              {uploading && (
                <div className="momo-dropzone__uploading">
                  <Icon.Loader size={20} className="spin" />
                </div>
              )}
            </div>
            <input
              ref={fileRef} type="file" accept="image/*"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />
          </div>

          <div className="momo-upload-note">
            <Icon.Info size={14} />
            <span>Your order will be confirmed within minutes once our team verifies your payment.</span>
          </div>

          <div className="momo-upload-actions">
            <button className="btn btn-outline" onClick={() => setStep('qr')}>
              <Icon.ArrowLeft size={16} /> Back to QR
            </button>
            <button
              className="btn btn-gold"
              onClick={handleSubmitScreenshot}
              disabled={!screenshotUrl || uploading}
            >
              {uploading ? 'Submitting...' : 'Submit Payment Proof'}
              {!uploading && <Icon.Check size={16} />}
            </button>
          </div>
        </div>
      )}

      {/* ── Done Step ── */}
      {step === 'done' && (
        <div className="momo-panel momo-panel--done">
          <div className="momo-done-icon">
            <Icon.CheckCircle size={52} />
          </div>
          <h3>Screenshot Received</h3>
          <p>Thank you. Our team will verify your payment and confirm your order shortly. You'll be notified via WhatsApp.</p>
          <div className="momo-done-order">
            Order <strong>{order.orderNumber}</strong>
          </div>
        </div>
      )}
    </div>
  );
}
