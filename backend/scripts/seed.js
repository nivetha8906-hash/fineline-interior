/**
 * Seeds the database with an admin account, categories, services, demo
 * projects, testimonials and website settings.
 *
 *   npm run seed            # create admin if missing, replace demo content
 *   npm run seed -- --reset-admin   # also reset the admin password
 *
 * Demo projects use royalty-free Unsplash and Pexels photography.
 */
require('dotenv').config();

const mongoose = require('mongoose');
const connectDB = require('../config/db');

const Admin = require('../models/Admin');
const Category = require('../models/Category');
const Project = require('../models/Project');
const Service = require('../models/Service');
const Testimonial = require('../models/Testimonial');
const WebsiteSettings = require('../models/WebsiteSettings');

const photo = (id, width = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

const pex = (id, width = 1600) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${width}`;

// Accepts a plain Unsplash id or a complete URL.
const img = (value, width) =>
  typeof value === 'string' && value.startsWith('http') ? value : photo(value, width);

// Each key names the room type shown in the photo. Checked one by one.
const P = {
  living1: '1600585154340-be6161a56a0c', // living room, wood feature wall
  living2: '1600566753086-00f18fb6b3ea', // living room with staircase
  living3: '1600210492486-724fe5c67fb0', // living room, gallery wall
  living4: '1586023492125-27b2c045efd7', // living room, yellow armchair
  living5: '1560448204-e02f11c3d0e2', // living room, neutral
  living6: '1567767292278-a4f21aa2d36e', // living room, soft seating
  living7: '1513694203232-719a280e022f', // living room, navy sofa
  living8: '1634712282287-14ed57b9cc89', // living room, blue armchair
  sofa: '1616486338812-3dadae4b4ace', // living room, cream sofa
  minimal: '1618221195710-dd6b41faaea6', // living room, plants
  interior1: '1493809842364-78817add7ffb', // living room, blue sofa
  interior2: '1615873968403-89e068629265', // living room, teal wall
  interior3: '1616137466211-f939a420be84', // living room, neutral
  interior4: '1600573472550-8090b5e0745e', // living room, pool view
  interior5: '1618219908412-a29a1bb7b86e', // living room, wood ceiling
  interior6: '1618220048045-10a6dbdf83e0', // living room, sideboard
  interior7: '1449247709967-d4461a6a6103', // study corner
  interior8: '1631679706909-1844bbd07221', // living room, cream
  bedroom1: '1616594039964-ae9021a400a0', // bedroom, dark walls
  bedroom2: '1595526114035-0d45ed16cfbf', // bedroom, light
  bedroom3: '1615874959474-d609969a20ed', // bedroom, plants
  bedroom4: '1616594039964-ae9021a400a0', // bedroom, dark walls
  bedroom5: '1595526114035-0d45ed16cfbf', // bedroom, light
  kitchen1: '1556911220-bff31c812dba', // kitchen, white
  kitchen2: '1600489000022-c2086d79f9d4', // kitchen, dark cabinets
  kitchen3: '1522708323590-d24dbb6b0267', // kitchen with dining
  kitchen4: '1600585152220-90363fe7e115', // kitchen, island
  kitchen5: '1484154218962-a197022b5858', // kitchen, white and steel
  bath1: '1600566752355-35792bedcfea', // bathroom
  bath2: '1600566752355-35792bedcfea', // bathroom
  bath3: '1600566752355-35792bedcfea', // bathroom
  wardrobe1: pex(3965545), // walk-in wardrobe, clothes and plants
  wardrobe2: pex(3315286), // walk-in wardrobe, grey joinery
  wardrobe3: pex(39733041), // wardrobe with glass and lighting
  wardrobe4: pex(20705886), // walk-in wardrobe, timber joinery
  dining1: '1600607687920-4e2a09cf159d', // dining room
  dining2: '1519710164239-da123dc03ef4', // dining room, white
  office1: '1497366754035-f200968a6e72', // office corridor
  office2: '1497366811353-6870744d04b2', // open office
  office3: '1524758631624-e2822e304c36', // office lounge
  house: '1600566753190-17f0baa2a6c3', // villa exterior
};

const categories = [
  { name: 'Residential', description: 'Complete homes designed around the people who live in them.' },
  { name: 'Commercial', description: 'Workplaces, studios and retail spaces with a clear point of view.' },
  { name: 'Villas', description: 'Larger homes where architecture and interiors meet.' },
  { name: 'Apartments', description: 'Urban apartments made calmer, lighter and more spacious.' },
  { name: 'Modular Kitchens', description: 'Precision-built kitchens with honest materials.' },
];

const projects = [
  {
    title: 'The Amraavati Residence',
    category: 'Residential',
    location: 'Bopal, Ahmedabad',
    year: 2024,
    area: '2,850 sq ft',
    style: 'Contemporary Indian',
    duration: '5 months',
    client: 'Private residence',
    shortDescription:
      'A four-bedroom family home layered in lime plaster, teak and handloom textiles — quiet, warm and built for a family of five.',
    description:
      'The brief was simple: a home that feels like a deep breath after a long day. We opened up the central spine of the apartment to let light travel from the east balcony to the dining room, then wrapped the living spaces in warm lime plaster and teak joinery. Every threshold is marked by a change in floor pattern rather than a door, so the plan reads as one continuous room. Custom furniture was built locally in Ahmedabad, and the family’s own art collection became the colour story for the entire house.',
    coverImage: img(P.living1),
    images: [P.living5, P.dining1, P.bedroom1, P.kitchen1, P.bath1],
    beforeImage: img(P.interior4),
    afterImage: img(P.living2),
    highlights: ['Full home turnkey', 'Custom teak joinery', 'Lime plaster walls', 'Landscape lighting'],
    featured: true,
    order: 1,
  },
  {
    title: 'Casa Verde',
    category: 'Apartments',
    location: 'Gandhinagar',
    year: 2023,
    area: '1,750 sq ft',
    style: 'Warm Minimal',
    duration: '3 months',
    client: 'Private residence',
    shortDescription:
      'A three-bedroom apartment reduced to its essentials — soft sage walls, oak, and one beautiful piece in every room.',
    description:
      'Casa Verde is what happens when a client trusts restraint. We removed two partition walls, replaced heavy curtains with linen sheers, and kept the palette to three tones: sage, oak and bone. Storage is entirely built-in and handleless so the walls read as surfaces rather than furniture. The result is an apartment that feels considerably larger than its plan — and much quieter.',
    coverImage: img(P.living4),
    images: [P.minimal, P.bedroom2, P.kitchen3, P.interior5],
    highlights: ['Space planning', 'Built-in storage', 'Linen drapery', 'Layered lighting'],
    featured: true,
    order: 2,
  },
  {
    title: 'Studio Meraki',
    category: 'Commercial',
    location: 'Prahladnagar, Ahmedabad',
    year: 2024,
    area: '2,100 sq ft',
    style: 'Warm Workspace',
    duration: '4 months',
    client: 'Design studio',
    shortDescription:
      'A working studio for a creative team: oak worktables, a library wall and a cafe-style pantry that doubles as a meeting room.',
    description:
      'We designed Studio Meraki for a twelve-person creative team that had outgrown a co-working space. The plan is deliberately open, with a long oak table anchoring the studio, a full-height library wall for samples and reference books, and a pantry that seats the whole team for lunch. Acoustic felt panels keep the open plan comfortable, and every material was chosen to age well under daily use.',
    coverImage: img(P.office1),
    images: [P.office3, P.office2, P.interior8],
    highlights: ['Open-plan layout', 'Acoustic treatment', 'Custom worktables', 'Pantry and lounge'],
    featured: true,
    order: 3,
  },
  {
    title: 'Sage House',
    category: 'Villas',
    location: 'Vesu, Surat',
    year: 2023,
    area: '3,600 sq ft',
    style: 'Modern Natural',
    duration: '7 months',
    client: 'Private residence',
    shortDescription:
      'A courtyard villa where the garden is visible from every room and the palette never strays far from stone and sage.',
    description:
      'Sage House is organised around a central courtyard, which means every room has a green view and cross ventilation. We used Kota stone in the living areas, micro-cement in the bathrooms and a restrained sage palette throughout. The furniture is low and generous, so the architecture stays the focus. The owners asked for a home that would still feel relevant in twenty years — nothing in this house is trend-driven.',
    coverImage: img(P.house),
    images: [P.living7, P.bedroom3, P.bath2, P.dining2],
    highlights: ['Courtyard planning', 'Kota stone flooring', 'Micro-cement bathrooms', 'Full landscape'],
    featured: false,
    order: 4,
  },
  {
    title: 'The Quiet Kitchen',
    category: 'Modular Kitchens',
    location: 'Alkapuri, Vadodara',
    year: 2024,
    area: '320 sq ft',
    style: 'Minimal',
    duration: '6 weeks',
    client: 'Private residence',
    shortDescription:
      'A galley kitchen rebuilt as a calm, handleless space with a stone island and dedicated coffee corner.',
    description:
      'The original kitchen was dark and disconnected from the dining room. We removed the wall between them and rebuilt the layout as a galley with a stone-topped island, a tall pantry, and a coffee corner that opens to the living room. Appliances are fully integrated, surfaces are quartz, and the cabinetry is a matte sage that reads almost grey in low light.',
    coverImage: img(P.kitchen1),
    images: [P.kitchen4, P.kitchen5, P.kitchen2],
    beforeImage: img(P.kitchen5),
    afterImage: img(P.kitchen1),
    highlights: ['Handleless cabinetry', 'Quartz surfaces', 'Integrated appliances', 'Coffee corner'],
    featured: false,
    order: 5,
  },
  {
    title: 'The Linen Suite',
    category: 'Residential',
    location: 'Koregaon Park, Pune',
    year: 2023,
    area: '460 sq ft',
    style: 'Soft Minimal',
    duration: '5 weeks',
    client: 'Private residence',
    shortDescription:
      'A primary bedroom suite in linen, plaster and brushed brass — designed around light and a very good reading chair.',
    description:
      'We treated the bedroom as a retreat rather than a storage problem. A full wall of handleless wardrobes disappears into the plaster, a linen upholstered bed sits low against a limewashed headboard wall, and a reading corner was carved out beside the window. Lighting is layered: warm downlights, a bedside pendant and a floor lamp for the chair. Nothing in the room competes for attention.',
    coverImage: img(P.bedroom3),
    images: [P.bedroom1, P.bedroom5, P.bath3],
    highlights: ['Limewashed walls', 'Handleless wardrobes', 'Layered lighting', 'Reading nook'],
    featured: false,
    order: 6,
  },
  {
    title: 'Aarambh Workspace',
    category: 'Commercial',
    location: 'Indiranagar, Bengaluru',
    year: 2022,
    area: '4,000 sq ft',
    style: 'Contemporary Office',
    duration: '5 months',
    client: 'Technology firm',
    shortDescription:
      'A 60-seat office with a material palette of terrazzo, cane and deep green — designed to feel more like a club than a cubicle farm.',
    description:
      'Aarambh needed a workspace that would make people want to come in. We planned the floor as a series of neighbourhoods rather than rows of desks: focused work zones, a library, four meeting rooms that double as phone booths, and a long communal table at the centre. Terrazzo flooring, cane pendants and a deep forest green feature wall give the office a warmth that photographs well but, more importantly, feels good to work in.',
    coverImage: img(P.office2),
    images: [P.office3, P.interior6, P.office1],
    highlights: ['60 seats', 'Four meeting rooms', 'Terrazzo and cane palette', 'Acoustic zoning'],
    featured: false,
    order: 7,
  },
  {
    title: 'The Wardrobe Gallery',
    category: 'Residential',
    location: 'Satellite, Ahmedabad',
    year: 2024,
    area: '180 sq ft',
    style: 'Tailored Minimal',
    duration: '4 weeks',
    client: 'Private residence',
    shortDescription:
      'A walk-in wardrobe designed like a small gallery — backlit shelving, a dressing island and a full-length mirror wall.',
    description:
      'This walk-in wardrobe was carved out of an underused guest bedroom. We lined the walls with full-height joinery, added a dressing island with a stone top, and backlit the shelving so the space reads as a boutique rather than a cupboard. A full-length mirror wall makes the 180 square feet feel twice its size.',
    coverImage: img(P.wardrobe1),
    images: [P.wardrobe2, P.wardrobe3, P.wardrobe4],
    highlights: ['Walk-in layout', 'Backlit shelving', 'Dressing island', 'Mirror wall'],
    featured: false,
    order: 8,
  },
];

const services = [
  {
    title: 'Residential Interior Design',
    shortDescription:
      'Complete homes designed end to end — from space planning and joinery to soft furnishings and the final styling day.',
    description:
      'We design homes around the way you actually live. Every residential project begins with a detailed conversation about routines, storage and light, and ends with a home that feels effortless to keep. Scope includes space planning, material palettes, custom joinery, lighting, furniture, furnishings and site supervision.',
    image: img(P.living1),
    icon: 'Home',
    features: ['Space planning and layouts', 'Custom joinery and furniture', 'Material and lighting design', 'Turnkey execution and styling'],
    startingPrice: 'From ₹1,200 / sq ft',
    order: 1,
  },
  {
    title: 'Commercial Interior Design',
    shortDescription:
      'Offices, studios and retail spaces that express your brand and still work hard every day.',
    description:
      'Commercial interiors have to perform. We balance brand expression with acoustics, durability, compliance and cost, planning the space around how your team and customers move through it. We work with your contractors or bring our own trusted team.',
    image: img(P.office1),
    icon: 'Building2',
    features: ['Workplace strategy', 'Brand-led material palettes', 'Acoustic and lighting design', 'Contractor coordination'],
    startingPrice: 'From ₹1,500 / sq ft',
    order: 2,
  },
  {
    title: 'Living Room Interiors',
    shortDescription:
      'The room you gather in — composed for conversation, natural light and everyday comfort.',
    description:
      'The living room carries the most weight in a home, and it is usually the room that gets the least design attention. We rework the layout, choose a palette that will still feel right in five years, and specify furniture at the correct scale for the space.',
    image: img(P.living2),
    icon: 'Sofa',
    features: ['Layout and furniture planning', 'Feature wall treatments', 'Custom seating and storage', 'Textiles and artwork curation'],
    startingPrice: 'From ₹85,000',
    order: 3,
  },
  {
    title: 'Bedroom Interiors',
    shortDescription:
      'Calm, layered bedrooms with intelligent storage and lighting that actually works at night.',
    description:
      'A good bedroom is quiet in every sense. We plan storage so it disappears, layer lighting for reading and for winding down, and choose materials that feel good underfoot. Wardrobes, headboard walls, dressers and soft furnishings are designed together rather than added later.',
    image: img(P.bedroom3),
    icon: 'BedDouble',
    features: ['Wardrobe and storage planning', 'Headboard and panelling', 'Layered bedroom lighting', 'Blackout and drapery'],
    startingPrice: 'From ₹1,10,000',
    order: 4,
  },
  {
    title: 'Modular Kitchen Design',
    shortDescription:
      'Precision-built kitchens planned around your cooking, with hardware and finishes that last.',
    description:
      'We design kitchens around the way you cook, not around a catalogue. Work triangles, appliance placement, tall storage and ventilation are settled before a single finish is chosen. Cabinetry is built to millimetre tolerances with branded hardware and moisture-resistant cores.',
    image: img(P.kitchen1),
    icon: 'CookingPot',
    features: ['Ergonomic work triangle', 'Handleless and profile shutters', 'Tall units and pantry storage', 'Branded hardware and quartz tops'],
    startingPrice: 'From ₹1,80,000',
    order: 5,
  },
  {
    title: 'Wardrobe Design',
    shortDescription:
      'Walk-in and sliding wardrobes with interior planning that gives every belonging a place.',
    description:
      'A wardrobe is only as good as its interior. We map your clothing, accessories and luggage before drawing a single shelf, then specify the right interior fittings — pull-outs, trouser racks, jewellery trays and shoe pull-outs — behind a finish that fits the room.',
    image: img(P.wardrobe1),
    icon: 'DoorOpen',
    features: ['Interior accessory planning', 'Sliding and walk-in options', 'Loft and luggage storage', 'Mirror and backlit detailing'],
    startingPrice: 'From ₹75,000',
    order: 6,
  },
  {
    title: 'Complete Home Interior Solutions',
    shortDescription:
      'One team, one contract, one handover day — everything from civil work to the last cushion.',
    description:
      'Our turnkey service covers the entire home: civil alterations, false ceilings, electrical and plumbing changes, joinery, painting, furniture, furnishings and styling. You get a single point of contact, a fixed schedule and a snag-free handover.',
    image: img(P.interior6),
    icon: 'LayoutGrid',
    features: ['Single-point project management', 'Civil, MEP and joinery', 'Fixed timeline and budget', 'Snag-free handover'],
    startingPrice: 'From ₹1,000 / sq ft',
    order: 7,
  },
];

const testimonials = [
  {
    name: 'Ritika Shah',
    location: 'Bopal, Ahmedabad',
    review:
      'We interviewed four designers before choosing FineLine. They were the only ones who asked how we actually use our home. Five months later we have a house that works for two kids, two dogs and a lot of guests — and it still looks beautiful.',
    rating: 5,
    projectType: 'Complete home interiors',
    order: 1,
  },
  {
    name: 'Arjun Mehta',
    location: 'Prahladnagar, Ahmedabad',
    review:
      'They handled our studio end to end while we were travelling. Weekly photo updates, one WhatsApp group, no surprises on the invoice. The space has completely changed how clients perceive our work.',
    rating: 5,
    projectType: 'Commercial interior',
    order: 2,
  },
  {
    name: 'Sneha and Karan Patel',
    location: 'Gandhinagar',
    review:
      'The restraint is what impressed us most. They talked us out of two things we thought we wanted, and they were right. The apartment feels twice the size it is.',
    rating: 5,
    projectType: 'Apartment interiors',
    order: 3,
  },
  {
    name: 'Dr. Nilesh Desai',
    location: 'Vesu, Surat',
    review:
      'Our villa took seven months and every single deadline was met. The site team was respectful and tidy, which mattered to us because we were living there through most of the work.',
    rating: 5,
    projectType: 'Villa interiors',
    order: 4,
  },
  {
    name: 'Meera Joshi',
    location: 'Koregaon Park, Pune',
    review:
      'The bedroom is the calmest room I have ever slept in. The wardrobe planning alone was worth it — I finally know where everything is.',
    rating: 5,
    projectType: 'Bedroom suite',
    order: 5,
  },
  {
    name: 'Vikram Rathod',
    location: 'Alkapuri, Vadodara',
    review:
      'The kitchen was finished in six weeks, exactly as drawn. Two years on, the hardware still feels new and the quartz has not a single mark. Very good work.',
    rating: 5,
    projectType: 'Modular kitchen',
    order: 6,
  },
];

const run = async () => {
  const resetAdmin = process.argv.includes('--reset-admin');

  await connectDB();

  /* ------------------------------- admin -------------------------------- */
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@finelineinterior.com').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeMe@2026';
  const adminName = process.env.ADMIN_NAME || 'FineLine Admin';

  let admin = await Admin.findOne({ email: adminEmail }).select('+password');
  if (!admin) {
    admin = await Admin.create({ name: adminName, email: adminEmail, password: adminPassword });
    console.log(`Admin created: ${admin.email}`);
  } else if (resetAdmin) {
    admin.password = adminPassword;
    admin.name = adminName;
    await admin.save();
    console.log(`Admin password reset: ${admin.email}`);
  } else {
    console.log(`Admin already exists: ${admin.email} (use --reset-admin to reset the password)`);
  }

  /* ------------------------------ content ------------------------------- */
  await Promise.all([
    Project.deleteMany({}),
    Service.deleteMany({}),
    Testimonial.deleteMany({}),
    Category.deleteMany({}),
  ]);
  console.log('Cleared existing projects, services, testimonials and categories');

  const categoryDocs = await Category.insertMany(categories);
  const categoryByName = categoryDocs.reduce(
    (acc, category) => ({ ...acc, [category.name]: category._id }),
    {}
  );

  const projectDocs = projects.map((project, index) => {
    const { category, images = [], ...rest } = project;
    return {
      ...rest,
      slug: rest.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      category: categoryByName[category],
      images: images.map((url) => ({ url: img(url), alt: `${rest.title} interior` })),
      coverImage: project.coverImage,
      beforeImage: project.beforeImage || '',
      afterImage: project.afterImage || '',
      published: true,
      order: rest.order ?? index + 1,
    };
  });

  await Project.insertMany(projectDocs);
  console.log(`${projectDocs.length} projects seeded`);

  const serviceDocs = services.map((service) => ({
    ...service,
    slug: service.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
    image: service.image,
    published: true,
  }));
  await Service.insertMany(serviceDocs);
  console.log(`${serviceDocs.length} services seeded`);

  await Testimonial.insertMany(testimonials.map((t) => ({ ...t, published: true })));
  console.log(`${testimonials.length} testimonials seeded`);

  // Settings keep their defaults on first creation; an existing document is
  // left untouched so admin edits are never overwritten by a re-seed.
  const existingSettings = await WebsiteSettings.findOne({ singleton: 'site' });
  if (!existingSettings) {
    await WebsiteSettings.create({ singleton: 'site' });
    console.log('Website settings created with business defaults');
  } else {
    console.log('Website settings already present — left untouched');
  }

  await mongoose.connection.close();
  console.log('\nSeed complete.');
  console.log(`Sign in at /admin/login with ${adminEmail}`);
};

run().catch(async (error) => {
  console.error('Seed failed:', error);
  await mongoose.connection.close().catch(() => {});
  process.exit(1);
});
