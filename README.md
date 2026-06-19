# Aadarshini Hospital Website

A complete hospital website with editable CMS, patient portal, and hospital management system.

## Features

### Public Website
- Home, About, Departments, Doctors, Services, Facilities
- Gallery, Contact
- Online Appointment Booking with patient registration
- Patient Portal link

### Full Page Editor (`/editor`) — **Recommended**
Edit the **entire website** on one scrollable page with live preview.

**Login:** `admin` / `Aadarshini@2026`

**Features:**
- Full Page Edit — all 10 sections on one page
- Split View — edit + live preview side by side
- Preview Mode — full website preview
- Copy & share editor weblink

### Admin Tile Editor (`/admin`)
Edit all website content including:
- Header, Hero, About, Departments, Doctors
- Facilities, Testimonials, Gallery
- Contact info and Footer

**Login:** `admin` / `Aadarshini@2026`

### Patient Portal (`/portal`)
- Patient login and registration
- Medical history, lab reports, prescriptions
- Appointment tracking

**Demo Login:** Patient ID `AH001` / Password `demo123`

### Hospital Management (`/management`)
*Not linked on public website - staff access only*
- OP Billing, IP Billing, Pharmacy Billing
- Stock Management, GST Reports
- QR Code Billing, Invoice Download

**Login:** `hospital` / `hospital123`

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Online Links

| Page | Local URL | Path |
|------|-----------|------|
| **Website** | http://localhost:3000 | `/` |
| **Full Page Editor** | http://localhost:3000/editor | `/editor` |
| **Patient Portal** | http://localhost:3000/portal | `/portal` |
| **Tile Editor** | http://localhost:3000/admin | `/admin` |

### Deploy Online (Permanent URL)
1. Create free account at [vercel.com](https://vercel.com)
2. Install Vercel CLI: `npm i -g vercel`
3. Run `vercel` in project folder
4. Your site will be live at `https://your-project.vercel.app`
5. Editor: `https://your-project.vercel.app/editor`

### Local Network Access
Other devices on same WiFi: `http://10.54.250.193:3000`

## Contact

**Aadarshini Hospital**
Old Bus Stand, Vellisandai Main Road, Marandahalli, Tamil Nadu 636806
Phone: 7010096929
