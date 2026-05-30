import { useState } from 'react';
import { api } from '../api';
import styles from './ApplyPage.module.css';

const LANGUAGES = ['Hindi', 'Tamil', 'Telugu', 'Marathi', 'English'];
const PURPOSES  = ['Home Loan', 'Business Loan', 'Education Loan', 'Personal Loan', 'Vehicle Loan', 'Medical Loan', 'Other'];

const initialForm = { name: '', mobile: '', amount: '', purpose: '', language: '' };

function validate(form) {
  const errs = {};
  if (!form.name.trim() || form.name.trim().length < 2) errs.name = 'Enter a valid full name';
  if (!/^\d{10}$/.test(form.mobile)) errs.mobile = 'Enter a valid 10-digit mobile number';
  if (!form.amount || isNaN(form.amount) || parseFloat(form.amount) <= 0)
    errs.amount = 'Enter a valid loan amount';
  if (!form.purpose) errs.purpose = 'Select a loan purpose';
  if (!form.language) errs.language = 'Select your preferred language';
  return errs;
}

export default function ApplyPage({ onGoToDashboard }) {
  const [form,     setForm]     = useState(initialForm);
  const [errors,   setErrors]   = useState({});
  const [loading,  setLoading]  = useState(false);
  const [apiError, setApiError] = useState('');
  const [success,  setSuccess]  = useState(null);

  function handleChange(e) {
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));
    setErrors(er => ({ ...er, [e.target.name]: '' }));
    setApiError('');
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const errs = validate(form);
    if (Object.keys(errs).length) { setErrors(errs); return; }

    setLoading(true);
    try {
      const data = await api.submitApplication({
        ...form,
        amount: parseFloat(form.amount),
      });
      setSuccess(data.application);
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setSuccess(null);
    setForm(initialForm);
    setErrors({});
  }

  if (success) {
    return (
      <div className={styles.successWrap + ' fade-up'}>
        <div className={styles.successCard}>
          <div className={styles.successIcon}>✓</div>
          <h2>Application Submitted!</h2>
          <p className={styles.successSub}>Your loan application has been received.</p>
          <div className={styles.refBox}>
            <span className={styles.refLabel}>Reference Number</span>
            <span className={styles.refId}>{success.id}</span>
          </div>
          <div className={styles.successDetails}>
            <div className={styles.sdRow}><span>Applicant</span><strong>{success.name}</strong></div>
            <div className={styles.sdRow}><span>Amount</span><strong>₹{Number(success.amount).toLocaleString('en-IN')}</strong></div>
            <div className={styles.sdRow}><span>Purpose</span><strong>{success.purpose}</strong></div>
            <div className={styles.sdRow}><span>Status</span><span className={styles.pendingBadge}>Pending</span></div>
          </div>
          <div className={styles.successActions}>
            <button className={styles.btnOutline} onClick={handleReset}>Apply Again</button>
            <button className={styles.btnPrimary} onClick={onGoToDashboard}>View Dashboard →</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrap + ' fade-up'}>
      <div className={styles.header}>
        <div className={styles.headerAccent}>LOAN APPLICATION</div>
        <h1 className={styles.title}>Apply for a Loan</h1>
        <p className={styles.sub}>Fill in your details below. We'll get back to you shortly.</p>
      </div>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.row2}>
          <Field label="Full Name" error={errors.name}>
            <input
              name="name" value={form.name} onChange={handleChange}
              placeholder="Ramesh Kumar" autoComplete="off" />
          </Field>
          <Field label="Mobile Number" error={errors.mobile}>
            <input
              name="mobile" value={form.mobile} onChange={handleChange}
              placeholder="9876543210" maxLength={10} inputMode="numeric" />
          </Field>
        </div>

        <div className={styles.row2}>
          <Field label="Loan Amount (₹)" error={errors.amount}>
            <input
              name="amount" value={form.amount} onChange={handleChange}
              placeholder="500000" inputMode="decimal" />
          </Field>
          <Field label="Loan Purpose" error={errors.purpose}>
            <select name="purpose" value={form.purpose} onChange={handleChange}>
              <option value="">Select purpose…</option>
              {PURPOSES.map(p => <option key={p}>{p}</option>)}
            </select>
          </Field>
        </div>

        <Field label="Preferred Language" error={errors.language}>
          <div className={styles.langGrid}>
            {LANGUAGES.map(l => (
              <label
                key={l}
                className={styles.langOption + (form.language === l ? ' ' + styles.langSelected : '')}
                style={{ '--lc': `var(--lang-${l.toLowerCase()})` }}
              >
                <input
                  type="radio" name="language" value={l}
                  checked={form.language === l} onChange={handleChange}
                  className={styles.srOnly} />
                {l}
              </label>
            ))}
          </div>
        </Field>

        {apiError && <div className={styles.apiError}>{apiError}</div>}

        <button type="submit" className={styles.submitBtn} disabled={loading}>
          {loading
            ? <><span className="spin" style={{display:'inline-block',width:16,height:16,border:'2px solid rgba(255,255,255,0.3)',borderTopColor:'#fff',borderRadius:'50%',marginRight:8}} />Submitting…</>
            : 'Submit Application →'}
        </button>
      </form>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <label style={{ fontSize: 13, fontWeight: 500, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
        {label}
      </label>
      {children}
      {error && <span style={{ fontSize: 12, color: 'var(--red)', marginTop: 2 }}>{error}</span>}
    </div>
  );
}
