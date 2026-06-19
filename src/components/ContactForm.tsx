"use client";

import { useState } from "react";
import { Phone, Mail, MapPin, Clock, Send } from "lucide-react";

interface ContactPageProps {
  contact: {
    address: string;
    phone: string;
    email: string;
    mapEmbed: string;
    workingHours: string;
  };
}

export default function ContactForm({ contact }: ContactPageProps) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setForm({ name: "", email: "", phone: "", message: "" });
  };

  return (
    <div className="grid lg:grid-cols-2 gap-8">
      <div className="space-y-6">
        <div className="card flex items-start gap-4">
          <MapPin className="w-6 h-6 text-primary shrink-0 mt-1" />
          <div>
            <h3 className="font-bold mb-1">Address</h3>
            <p className="text-muted">{contact.address}</p>
          </div>
        </div>
        <div className="card flex items-start gap-4">
          <Phone className="w-6 h-6 text-primary shrink-0 mt-1" />
          <div>
            <h3 className="font-bold mb-1">Phone</h3>
            <a href={`tel:${contact.phone}`} className="text-primary hover:underline">{contact.phone}</a>
          </div>
        </div>
        <div className="card flex items-start gap-4">
          <Mail className="w-6 h-6 text-primary shrink-0 mt-1" />
          <div>
            <h3 className="font-bold mb-1">Email</h3>
            <a href={`mailto:${contact.email}`} className="text-primary hover:underline">{contact.email}</a>
          </div>
        </div>
        <div className="card flex items-start gap-4">
          <Clock className="w-6 h-6 text-primary shrink-0 mt-1" />
          <div>
            <h3 className="font-bold mb-1">Working Hours</h3>
            <p className="text-muted">{contact.workingHours}</p>
          </div>
        </div>
        <div className="rounded-xl overflow-hidden h-64 bg-slate-200">
          <iframe
            src={contact.mapEmbed}
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Hospital Location"
          />
        </div>
      </div>

      <div className="card">
        <h3 className="text-xl font-bold mb-6">Send us a Message</h3>
        {submitted ? (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Send className="w-8 h-8 text-green-600" />
            </div>
            <h4 className="text-xl font-bold text-green-600 mb-2">Message Sent!</h4>
            <p className="text-muted">We will get back to you shortly.</p>
            <button onClick={() => setSubmitted(false)} className="btn-outline mt-4 text-sm">Send Another</button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Full Name</label>
              <input className="input-field" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input-field" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            <div>
              <label className="label">Phone</label>
              <input className="input-field" required value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            </div>
            <div>
              <label className="label">Message</label>
              <textarea className="input-field min-h-32" required value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
            </div>
            <button type="submit" className="btn-primary w-full justify-center">
              <Send className="w-4 h-4" /> Send Message
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
