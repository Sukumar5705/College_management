import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, CheckCircle2, Info, Lock, ShieldCheck, Upload, User, X, GraduationCap } from 'lucide-react';
import { AppBar } from '../../components/shared/AppBar';
import { AsyncBoundary } from '../../components/shared/AsyncBoundary';
import { Avatar } from '../../components/ui/Avatar';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { FormField } from '../../components/ui/FormField';
import { SelectField } from '../../components/ui/SelectField';
import { TextArea } from '../../components/ui/TextArea';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { useAsync } from '../../hooks/useAsync';
import { repositories } from '../../services';
import type { Student, StudentUpdate } from '../../data/contracts/student';
import './profile.css';

const Form: React.FC<{ student: Student; exams: string[] }> = ({ student, exams }) => {
  const navigate = useNavigate();
  const fileRef = useRef<HTMLInputElement>(null);
  const [v, setV] = useState<StudentUpdate>({});
  const [photo, setPhoto] = useState(student.photoUrl);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState(false);
  const val = <K extends keyof StudentUpdate>(k: K) => (v[k] ?? student[k]) as string;
  const set = (k: keyof StudentUpdate) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setV({ ...v, [k]: e.target.value });
  const errors = { fullName: val('fullName').trim() ? '' : 'Full name is required', email: /^\S+@\S+\.\S+$/.test(val('email')) ? '' : 'Enter a valid email address' };
  const invalid = Object.values(errors).some(Boolean);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setToast(false), 3500); return () => clearTimeout(t); }, [toast]);
  const save = async () => { if (invalid) return; setSaving(true); await repositories.student.update(v); setSaving(false); setToast(true); };
  return (
    <>
      <div className="avatar-block">
        <div className="avatar-block__pic">
          <Avatar name={student.fullName} src={photo} size="large" className="avatar--xl" />
          <button type="button" aria-label="Change photo" className="avatar-block__cam" onClick={() => fileRef.current?.click()}><Camera size={14} /></button>
        </div>
        <input ref={fileRef} hidden type="file" accept="image/png,image/jpeg,image/heic" onChange={(e) => { const f = e.target.files?.[0]; if (f) setPhoto(URL.createObjectURL(f)); }} />
        <Button variant="secondary" size="sm" leadingIcon={<Upload size={12} />} onClick={() => fileRef.current?.click()}>Change Photo</Button>
        <small className="u-text-secondary">JPG, PNG or HEIC • Max size 5 MB</small>
      </div>
      <Card padding="lg">
        <h2 className="sec-h"><User size={16} />Personal Details</h2><p className="u-text-secondary sec-p">Update your personal and contact information</p>
        <div className="stack" style={{ gap: 'var(--space-4)' }}>
          <FormField label="Full Name *" value={val('fullName')} onChange={set('fullName')} error={errors.fullName} />
          <div>
            <div className="row row--between" style={{ marginBottom: 8 }}><b style={{ fontSize: 'var(--font-size-sm)' }}>Phone Number (Registered Login)</b><StatusBadge variant="neutral" label="OTP Locked" /></div>
            <div className="locked"><span>{student.phone}</span><Lock size={14} /></div>
            <p className="note" style={{ background: 'transparent', padding: '8px 0 0' }}><Info size={13} style={{ flexShrink: 0 }} />Contact front desk reception to change your registered mobile number.</p>
          </div>
          <FormField label="Email Address *" type="email" value={val('email')} onChange={set('email')} error={errors.email} />
          <FormField label="Alternate / Guardian Phone" type="tel" value={val('altPhone') ?? ''} onChange={set('altPhone')} hint="Used for emergency notifications or branch communications." />
          <div className="duo">
            <FormField label="Date of Birth *" type="date" value={val('dob')} onChange={set('dob')} />
            <SelectField label="Gender *" value={val('gender')} onChange={set('gender')} options={['Male', 'Female', 'Other'].map((g) => ({ value: g, label: g }))} />
          </div>
          <TextArea label="Permanent / Current Address" rows={3} value={val('address')} onChange={set('address')} />
        </div>
      </Card>
      <Card padding="lg">
        <h2 className="sec-h"><GraduationCap size={16} />Academic & Exam Focus</h2><p className="u-text-secondary sec-p">Helps study hall managers curate peer groups</p>
        <SelectField label="Target Exam Preparation *" value={val('examFocus')} onChange={set('examFocus')} options={exams.map((e) => ({ value: e, label: e }))} />
        <p className="u-text-secondary sec-p" style={{ marginTop: 8 }}>Allocates you to designated quiet study corridors matching syllabus schedule.</p>
      </Card>
      <div className="note" style={{ background: 'var(--color-info-surface)' }}><ShieldCheck size={16} style={{ flexShrink: 0 }} /><div><b style={{ color: 'var(--color-text-primary)' }}>Desk Allocations & Shift Protection</b><br />Membership, assigned seat (<b>{student.seatCode}</b>), morning shift, and branch details are managed through library desk operations. To request desk or shift transfers, use the <b>Requests</b> tab.</div></div>
      <div className="profile-actions"><Button variant="secondary" size="lg" onClick={() => navigate(-1)}>Cancel</Button><Button size="lg" leadingIcon={<CheckCircle2 size={16} />} loading={saving} disabled={invalid} onClick={save}>Save Changes</Button></div>
      {toast && <div className="toast" role="status"><span className="row" style={{ gap: 8 }}><CheckCircle2 size={16} />Profile updated successfully • All changes saved</span><button aria-label="Dismiss" onClick={() => setToast(false)}><X size={14} /></button></div>}
    </>
  );
};

export const EditProfilePage: React.FC = () => {
  const state = useAsync(async () => ({ student: await repositories.student.getCurrent(), exams: await repositories.student.examOptions() }));
  return (
    <div className="stack">
      <AppBar title="Edit Profile" centered actions={<></>} />
      <AsyncBoundary state={state}>{({ student, exams }) => <Form student={student} exams={exams} />}</AsyncBoundary>
    </div>
  );
};
export default EditProfilePage;
