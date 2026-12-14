const mongoose = require('mongoose');
const dotenv = require('dotenv');
const path = require('path');
const Car = require('./models/Car');

dotenv.config({ path: path.join(__dirname, '.env') });

const sampleCars = [
  {
    title: 'Toyota Corolla Altis Grande X 1.8',
    make: 'Toyota',
    model: 'Corolla',
    year: 2023,
    price: 7450000,
    mileage: 16500,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    color: 'Super White',
    city: 'Lahore',
    image: '/cars/corolla.jpg',
    description: 'Bumper-to-bumper genuine, beige interior, sunroof, Toyota dealership maintained.',
    featured: true,
    status: 'Available',
  },
  {
    title: 'Honda Civic Oriel 1.5 Turbo',
    make: 'Honda',
    model: 'Civic',
    year: 2024,
    price: 9150000,
    mileage: 7800,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    color: 'Meteoroid Gray',
    city: 'Islamabad',
    image: '/cars/civic.jpg',
    description: 'First owner, Islamabad registered, Honda Sensing, mint condition.',
    featured: true,
    status: 'Available',
  },
  {
    title: 'Toyota Fortuner Legender 2.8',
    make: 'Toyota',
    model: 'Fortuner',
    year: 2023,
    price: 18900000,
    mileage: 14200,
    fuelType: 'Diesel',
    transmission: 'Automatic',
    color: 'Attitude Black',
    city: 'Lahore',
    image: '/cars/fortuner.jpg',
    description: '4x4 Sigma 4 Legender, two-tone interior, 360 camera, complete service record.',
    featured: true,
    status: 'Available',
  },
  {
    title: 'Suzuki Alto VXL AGS',
    make: 'Suzuki',
    model: 'Alto',
    year: 2024,
    price: 3050000,
    mileage: 5400,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    color: 'Pearl White',
    city: 'Karachi',
    image: '/cars/alto.jpg',
    description: 'Fuel-efficient city car, AGS automatic, 100% genuine paint, Karachi registered.',
    featured: false,
    status: 'Available',
  },
  {
    title: 'Kia Sportage AWD',
    make: 'Kia',
    model: 'Sportage',
    year: 2023,
    price: 8350000,
    mileage: 19200,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    color: 'Cherry Black',
    city: 'Islamabad',
    image:
      'https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80',
    description: 'Panoramic sunroof, AWD, Kia Motors maintained, neat and clean.',
    featured: false,
    status: 'Available',
  },
  {
    title: 'Hyundai Tucson GLS Sport',
    make: 'Hyundai',
    model: 'Tucson',
    year: 2023,
    price: 8650000,
    mileage: 15800,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    color: 'Phantom Black',
    city: 'Lahore',
    image:
      'https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=80',
    description: 'Panaromic roof, smart tailgate, wireless charger, spotless exterior.',
    featured: false,
    status: 'Available',
  },
  {
    title: 'Toyota Yaris ATIV X 1.5',
    make: 'Toyota',
    model: 'Yaris',
    year: 2023,
    price: 5650000,
    mileage: 21000,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    color: 'Silver Metallic',
    city: 'Rawalpindi',
    image:
      'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80',
    description: 'Push start, climate control, alloy rims, well-maintained family sedan.',
    featured: false,
    status: 'Available',
  },
  {
    title: 'Changan Oshan X7 FutureSense',
    make: 'Changan',
    model: 'Oshan X7',
    year: 2024,
    price: 8950000,
    mileage: 9500,
    fuelType: 'Petrol',
    transmission: 'Automatic',
    color: 'Space Gray',
    city: 'Karachi',
    image:
      'https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=1200&q=80',
    description: '5-seater FutureSense, adaptive cruise control, heated/ventilated seats.',
    featured: false,
    status: 'Available',
  },
];

async function seed() {
  try {
    const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/cars-empire';
    await mongoose.connect(uri);
    await Car.deleteMany({});
    await Car.insertMany(sampleCars);
    console.log(`Seeded ${sampleCars.length} Pakistani cars into MongoDB.`);
    process.exit(0);
  } catch (err) {
    console.error('Seed error:', err.message);
    process.exit(1);
  }
}

seed();
