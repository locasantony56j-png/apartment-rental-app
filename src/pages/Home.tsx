import React from 'react';
import { motion } from 'motion/react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, ArrowRight, MessageCircle, Star, Clock, CheckCircle2, MapPin } from 'lucide-react';
import { ALL_PROPERTIES, Property } from '../data/properties';

const POPULAR_CITIES = [
  { name: 'New York', state: 'NY', image: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&q=80&w=800' },
  { name: 'Los Angeles', state: 'CA', image: 'https://images.unsplash.com/photo-1542736667-069246bdbc6d?auto=format&fit=crop&q=80&w=800' },
  { name: 'Chicago', state: 'IL', image: 'https://images.unsplash.com/photo-1494522722173-8801460bc217?auto=format&fit=crop&q=80&w=800' },
  { name: 'Houston', state: 'TX', image: 'https://images.unsplash.com/photo-1530089711124-9ca31fb9e863?auto=format&fit=crop&q=80&w=800' },
];

const ALL_STATES = [
  { name: "Alabama", abbr: "AL", image: "https://images.unsplash.com/photo-1627308595229-7830a5c91f9f?auto=format&fit=crop&q=80&w=600" },
  { name: "Alaska", abbr: "AK", image: "https://images.unsplash.com/photo-1531327431556-7a5bb6333157?auto=format&fit=crop&q=80&w=600" },
  { name: "Arizona", abbr: "AZ", image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&q=80&w=600" },
  { name: "Arkansas", abbr: "AR", image: "https://images.unsplash.com/photo-1563823214534-7a99806a6c4b?auto=format&fit=crop&q=80&w=600" },
  { name: "California", abbr: "CA", image: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&q=80&w=600" },
  { name: "Colorado", abbr: "CO", image: "https://images.unsplash.com/photo-1544077960-604201fe74bc?auto=format&fit=crop&q=80&w=600" },
  { name: "Connecticut", abbr: "CT", image: "https://images.unsplash.com/photo-1589467268800-47672909403b?auto=format&fit=crop&q=80&w=600" },
  { name: "Delaware", abbr: "DE", image: "https://images.unsplash.com/photo-1543783234-97216a674400?auto=format&fit=crop&q=80&w=600" },
  { name: "Florida", abbr: "FL", image: "https://images.unsplash.com/photo-1506466010722-395aa2bef877?auto=format&fit=crop&q=80&w=600" },
  { name: "Georgia", abbr: "GA", image: "https://images.unsplash.com/photo-1540243462485-220d6939454b?auto=format&fit=crop&q=80&w=600" },
  { name: "Hawaii", abbr: "HI", image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&q=80&w=600" },
  { name: "Idaho", abbr: "ID", image: "https://images.unsplash.com/photo-1534430480872-3498386e7a20?auto=format&fit=crop&q=80&w=600" },
  { name: "Illinois", abbr: "IL", image: "https://images.unsplash.com/photo-1494522722173-8801460bc217?auto=format&fit=crop&q=80&w=600" },
  { name: "Indiana", abbr: "IN", image: "https://images.unsplash.com/photo-1536431311719-398b6704d4cc?auto=format&fit=crop&q=80&w=600" },
  { name: "Iowa", abbr: "IA", image: "https://images.unsplash.com/photo-1599824446924-f725a371c6d1?auto=format&fit=crop&q=80&w=600" },
  { name: "Kansas", abbr: "KS", image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=600" },
  { name: "Kentucky", abbr: "KY", image: "https://images.unsplash.com/photo-1541844053589-3d628995ec43?auto=format&fit=crop&q=80&w=600" },
  { name: "Louisiana", abbr: "LA", image: "https://images.unsplash.com/photo-1505245208761-ba872912fac0?auto=format&fit=crop&q=80&w=600" },
  { name: "Maine", abbr: "ME", image: "https://images.unsplash.com/photo-1530912585210-79165aa042f9?auto=format&fit=crop&q=80&w=600" },
  { name: "Maryland", abbr: "MD", image: "https://images.unsplash.com/photo-1517404212328-40a6b5a45a75?auto=format&fit=crop&q=80&w=600" },
  { name: "Massachusetts", abbr: "MA", image: "https://images.unsplash.com/photo-1501979376754-2ff867a4f66e?auto=format&fit=crop&q=80&w=600" },
  { name: "Michigan", abbr: "MI", image: "https://images.unsplash.com/photo-1523975172669-aa32e2593b4d?auto=format&fit=crop&q=80&w=600" },
  { name: "Minnesota", abbr: "MN", image: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&q=80&w=600" },
  { name: "Mississippi", abbr: "MS", image: "https://images.unsplash.com/photo-1589140274191-2f08089069d3?auto=format&fit=crop&q=80&w=600" },
  { name: "Missouri", abbr: "MO", image: "https://images.unsplash.com/photo-1534015243160-c44d18837136?auto=format&fit=crop&q=80&w=600" },
  { name: "Montana", abbr: "MT", image: "https://images.unsplash.com/photo-1510617300188-df096956637e?auto=format&fit=crop&q=80&w=600" },
  { name: "Nebraska", abbr: "NE", image: "https://images.unsplash.com/photo-1563823214534-7a99806a6c4b?auto=format&fit=crop&q=80&w=600" },
  { name: "Nevada", abbr: "NV", image: "https://images.unsplash.com/photo-1470076892663-af684e5a15af?auto=format&fit=crop&q=80&w=600" },
  { name: "New Hampshire", abbr: "NH", image: "https://images.unsplash.com/photo-1517032703810-e7f097072551?auto=format&fit=crop&q=80&w=600" },
  { name: "New Jersey", abbr: "NJ", image: "https://images.unsplash.com/photo-1558231908-167812995574?auto=format&fit=crop&q=80&w=600" },
  { name: "New Mexico", abbr: "NM", image: "https://images.unsplash.com/photo-1502472545330-0397cc182c77?auto=format&fit=crop&q=80&w=600" },
  { name: "New York", abbr: "NY", image: "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&q=80&w=600" },
  { name: "North Carolina", abbr: "NC", image: "https://images.unsplash.com/photo-1523438097201-512ae7d59c44?auto=format&fit=crop&q=80&w=600" },
  { name: "North Dakota", abbr: "ND", image: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=600" },
  { name: "Ohio", abbr: "OH", image: "https://images.unsplash.com/photo-1524331494860-23a9d94944f2?auto=format&fit=crop&q=80&w=600" },
  { name: "Oklahoma", abbr: "OK", image: "https://images.unsplash.com/photo-1536431311719-398b6704d4cc?auto=format&fit=crop&q=80&w=600" },
  { name: "Oregon", abbr: "OR", image: "https://images.unsplash.com/photo-1494500664128-d822177af276?auto=format&fit=crop&q=80&w=600" },
  { name: "Pennsylvania", abbr: "PA", image: "https://images.unsplash.com/photo-1549925245-da6658dfa32e?auto=format&fit=crop&q=80&w=600" },
  { name: "Rhode Island", abbr: "RI", image: "https://images.unsplash.com/photo-1517404212328-40a6b5a45a75?auto=format&fit=crop&q=80&w=600" },
  { name: "South Carolina", abbr: "SC", image: "https://images.unsplash.com/photo-1508433957232-3107f50d6353?auto=format&fit=crop&q=80&w=600" },
  { name: "South Dakota", abbr: "SD", image: "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&q=80&w=600" },
  { name: "Tennessee", abbr: "TN", image: "https://images.unsplash.com/photo-1541844053589-3d628995ec43?auto=format&fit=crop&q=80&w=600" },
  { name: "Texas", abbr: "TX", image: "https://images.unsplash.com/photo-1530089711124-9ca31fb9e863?auto=format&fit=crop&q=80&w=600" },
  { name: "Utah", abbr: "UT", image: "https://images.unsplash.com/photo-1510617300188-df096956637e?auto=format&fit=crop&q=80&w=600" },
  { name: "Vermont", abbr: "VT", image: "https://images.unsplash.com/photo-1517032703810-e7f097072551?auto=format&fit=crop&q=80&w=600" },
  { name: "Virginia", abbr: "VA", image: "https://images.unsplash.com/photo-1506466010722-395aa2bef877?auto=format&fit=crop&q=80&w=600" },
  { name: "Washington", abbr: "WA", image: "https://images.unsplash.com/photo-1501594907352-04cda38ebc29?auto=format&fit=crop&q=80&w=600" },
  { name: "West Virginia", abbr: "WV", image: "https://images.unsplash.com/photo-1589140274191-2f08089069d3?auto=format&fit=crop&q=80&w=600" },
  { name: "Wisconsin", abbr: "WI", image: "https://images.unsplash.com/photo-1523975172669-aa32e2593b4d?auto=format&fit=crop&q=80&w=600" },
  { name: "Wyoming", abbr: "WY", image: "https://images.unsplash.com/photo-1510798831971-661eb04b3739?auto=format&fit=crop&q=80&w=600" }
];

const stats = [
  { label: 'Renters helped', value: '50K+', icon: CheckCircle2 },
  { label: 'Avg. rating', value: '4.9★', icon: Star },
  { label: 'Avg. response', value: '48 hr', icon: Clock },
];

const FEATURED_LISTINGS = [
  {
    id: 1,
    title: '777 S Mayde Creek Dr, Houston, TX 77079',
    price: '$1,250',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 2,
    title: '2100 Memorial Dr, Houston, TX 77007',
    price: '$2,150',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 3,
    title: '1500 Hadley St, Houston, TX 77002',
    price: '$3,100',
    address: 'Houston, TX',
    specs: '3 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 4,
    title: '1212 Main St, Houston, TX 77002',
    price: '$2,500',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 5,
    title: '3333 Weslayan St, Houston, TX 77027',
    price: '$4,200',
    address: 'Houston, TX',
    specs: '4 Beds · 3 Baths',
    image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 6,
    title: '917 Franklin St, Houston, TX 77002',
    price: '$1,150',
    address: 'Houston, TX',
    specs: 'Studio · 1 Bath',
    image: 'https://images.unsplash.com/photo-1536376074432-8aa6d0151f0a?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 7,
    title: '4500 Washington Ave, Houston, TX 77007',
    price: '$1,850',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1560448204-61dc36dc98ce?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 8,
    title: '1900 West Loop S, Houston, TX 77027',
    price: '$2,450',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1574362848149-11496d93a7c7?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 9,
    title: '1001 Fannin St, Houston, TX 77002',
    price: '$3,800',
    address: 'Houston, TX',
    specs: '3 Beds · 3 Baths',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 10,
    title: '2900 N Loop W Fwy, Houston, TX 77092',
    price: '$1,350',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1493236296276-23136214578b?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 11,
    title: '800 Town and Country Blvd, Houston, TX 77024',
    price: '$2,950',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1531971589569-0d93a595c8f1?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 12,
    title: '1700 Post Oak Blvd, Houston, TX 77056',
    price: '$5,500',
    address: 'Houston, TX',
    specs: '3 Beds · 3.5 Baths',
    image: 'https://images.unsplash.com/photo-1512914890251-2f96a9b0bbe2?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 13,
    title: '2400 W Loop S, Houston, TX 77027',
    price: '$2,850',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 14,
    title: '500 Crawford St, Houston, TX 77002',
    price: '$1,950',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 15,
    title: '3800 Main St, Houston, TX 77002',
    price: '$1,650',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 16,
    title: '2111 Austin St, Houston, TX 77002',
    price: '$2,250',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 17,
    title: '1400 Hermann Dr, Houston, TX 77004',
    price: '$3,200',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 18,
    title: '5505 Belrose Dr, Houston, TX 77035',
    price: '$1,400',
    address: 'Houston, TX',
    specs: '3 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 19,
    title: '1111 Rusk St, Houston, TX 77002',
    price: '$4,500',
    address: 'Houston, TX',
    specs: '2 Beds · 2.5 Baths',
    image: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 20,
    title: '2000 Post Oak Blvd, Houston, TX 77056',
    price: '$6,800',
    address: 'Houston, TX',
    specs: '4 Beds · 4 Baths',
    image: 'https://images.unsplash.com/photo-1512914890251-2f96a9b0bbe2?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 21,
    title: '1711 Old Spanish Trail, Houston, TX 77054',
    price: '$1,200',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 22,
    title: '4004 Montrose Blvd, Houston, TX 77006',
    price: '$2,300',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 23,
    title: '2400 McCue Rd, Houston, TX 77056',
    price: '$1,900',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 24,
    title: '1616 Main St, Houston, TX 77002',
    price: '$2,700',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 25,
    title: '1213 Westheimer Rd, Houston, TX 77006',
    price: '$3,400',
    address: 'Houston, TX',
    specs: '3 Beds · 2.5 Baths',
    image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 26,
    title: '500 Jackson St, Houston, TX 77002',
    price: '$1,750',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 27,
    title: '3000 Sage Rd, Houston, TX 77056',
    price: '$2,100',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 28,
    title: '800 Westcott St, Houston, TX 77007',
    price: '$2,600',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 29,
    title: '2121 Mid Ln, Houston, TX 77027',
    price: '$1,850',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 30,
    title: '1550 Leeland St, Houston, TX 77002',
    price: '$3,000',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 31,
    title: '1100 Louisiana St, Houston, TX 77002',
    price: '$3,500',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1512918728675-ed5a9ecdebfd?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 32,
    title: '515 Post Oak Blvd, Houston, TX 77027',
    price: '$2,400',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 33,
    title: '1414 Texas Ave, Houston, TX 77002',
    price: '$1,950',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 34,
    title: '2424 W Holcombe Blvd, Houston, TX 77030',
    price: '$1,650',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1484154218962-a197022b5858?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 35,
    title: '1000 Main St, Houston, TX 77002',
    price: '$4,200',
    address: 'Houston, TX',
    specs: '3 Beds · 3 Baths',
    image: 'https://images.unsplash.com/photo-1512914890251-2f96a9b0bbe2?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 36,
    title: '2111 Westheimer Rd, Houston, TX 77098',
    price: '$2,800',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 37,
    title: '3333 Allen Pkwy, Houston, TX 77019',
    price: '$3,100',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 38,
    title: '1900 St James Pl, Houston, TX 77056',
    price: '$2,200',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 39,
    title: '500 W Gulf Bank Rd, Houston, TX 77037',
    price: '$1,100',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 41,
    title: '1200 S Post Oak Ln, Houston, TX 77056',
    price: '$2,900',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 42,
    title: '2100 Tanglewilde St, Houston, TX 77063',
    price: '$1,250',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 43,
    title: '5000 Montrose Blvd, Houston, TX 77006',
    price: '$3,800',
    address: 'Houston, TX',
    specs: '3 Beds · 3 Baths',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 44,
    title: '1500 Hadley St, Houston, TX 77002',
    price: '$2,100',
    address: 'Houston, TX',
    specs: '1 Bed · 1 Bath',
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 45,
    title: '2222 Westerland Dr, Houston, TX 77063',
    price: '$1,450',
    address: 'Houston, TX',
    specs: '2 Beds · 1.5 Baths',
    image: 'https://images.unsplash.com/photo-1493809842364-78817add7ffb?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 46,
    title: '3000 Post Oak Blvd, Houston, TX 77056',
    price: '$5,200',
    address: 'Houston, TX',
    specs: '3 Beds · 3.5 Baths',
    image: 'https://images.unsplash.com/photo-1512914890251-2f96a9b0bbe2?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 47,
    title: '1111 Caroline St, Houston, TX 77002',
    price: '$2,650',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 48,
    title: '4444 Westheimer Rd, Houston, TX 77027',
    price: '$4,100',
    address: 'Houston, TX',
    specs: '2 Beds · 2.5 Baths',
    image: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 49,
    title: '900 Town and Country Blvd, Houston, TX 77024',
    price: '$3,300',
    address: 'Houston, TX',
    specs: '2 Beds · 2 Baths',
    image: 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?auto=format&fit=crop&q=80&w=800'
  },
  {
    id: 50,
    title: '1800 Post Oak Blvd, Houston, TX 77056',
    price: '$7,500',
    address: 'Houston, TX',
    specs: '4 Beds · 4.5 Baths',
    image: 'https://images.unsplash.com/photo-1512914890251-2f96a9b0bbe2?auto=format&fit=crop&q=80&w=800'
  }
];

export default function Home() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = React.useState('');
  const [searchResults, setSearchResults] = React.useState<Property[]>([]);
  const [isSearching, setIsSearching] = React.useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      setIsSearching(false);
      setSearchResults([]);
      return;
    }

    const query = searchQuery.toLowerCase();
    const results = ALL_PROPERTIES.filter(p => 
      p.title.toLowerCase().includes(query)
    ).slice(0, 50); // Limit to 50 results for performance

    setSearchResults(results);
    setIsSearching(true);
  };

  const [showMore, setShowMore] = React.useState(false);

  const featuredProperties = isSearching 
    ? searchResults 
    : (showMore ? ALL_PROPERTIES : ALL_PROPERTIES.slice(0, 9));

  return (
    <div className="min-h-screen bg-white">
      {/* Hero Section */}
      <div className="relative h-[600px] md:h-[750px] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&q=80&w=2000" 
            alt="Luxury Apartment" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]" />
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-4xl md:text-8xl font-black text-white mb-6 tracking-tight leading-tight"
          >
            Find Your <span className="text-[#7ED321]">Perfect</span> Home
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-lg md:text-2xl text-slate-100 font-medium mb-12 max-w-3xl mx-auto"
          >
            Access exclusive listings and simplified applications for apartments and houses in every state across America.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white p-2 rounded-3xl shadow-2xl flex flex-col md:flex-row gap-2 max-w-3xl mx-auto"
          >
            <form onSubmit={handleSearch} className="flex-1 flex items-center gap-3 px-6 py-4">
              <Search className="text-slate-300 w-6 h-6" />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter address, city or state..." 
                className="w-full outline-none text-slate-800 font-bold placeholder:text-slate-300"
              />
            </form>
            <button 
              onClick={handleSearch}
              className="bg-[#7ED321] text-white px-12 py-5 rounded-2xl font-black text-xl hover:bg-[#6fba1d] transition-all flex items-center justify-center gap-2"
            >
              Search Homes
            </button>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-12 flex justify-center"
          >
            <button 
              onClick={() => navigate('/apply')}
              className="text-white font-black text-4xl md:text-7xl uppercase flex items-center gap-6 hover:text-[#7ED321] transition-all group"
            >
              Apply Now
              <ArrowRight className="w-12 h-12 md:w-20 md:h-20 group-hover:translate-x-6 transition-transform stroke-[4px]" />
            </button>
          </motion.div>
        </div>
      </div>

      {/* Trust Stats */}
      <section className="bg-white py-16 border-b border-slate-50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-center gap-12 md:gap-32">
            {stats.map((stat) => (
              <div key={stat.label} className="text-center md:text-left">
                <div className="text-5xl font-black text-slate-900 mb-1">{stat.value}</div>
                <div className="text-sm text-slate-400 font-bold uppercase tracking-widest">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-end justify-between mb-16">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-black bg-[#7ED321]/10 text-[#7ED321] mb-6 uppercase tracking-widest border border-[#7ED321]/20">
                💎 Premium Listings
              </div>
              <h2 className="text-4xl sm:text-6xl font-black text-slate-900 tracking-tight">Featured Properties</h2>
            </div>
            <Link to="/apply" className="hidden sm:flex items-center gap-2 font-black text-[#7ED321] hover:underline">
              View All <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {featuredProperties.map((property) => (
              <motion.div 
                key={property.id}
                whileHover={{ y: -10 }}
                className="bg-white rounded-[2rem] overflow-hidden group flex flex-col"
              >
                <div className="h-[300px] overflow-hidden relative rounded-[2rem]">
                  <img src={property.image} alt={property.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute top-6 left-6 px-5 py-2.5 bg-white/95 backdrop-blur rounded-2xl font-black text-xl text-slate-900 shadow-xl ring-1 ring-black/5">
                    {property.price}<span className="text-sm text-slate-500 font-bold">/mo</span>
                  </div>
                </div>
                <div className="pt-8 pb-4 flex-1">
                  <h3 className="text-2xl font-black text-[#0F2038] mb-4 leading-tight group-hover:text-[#7ED321] transition-colors">{property.title}</h3>
                  <div className="flex flex-col gap-2 mb-8">
                    <div className="flex items-center gap-2 text-slate-400">
                      <MapPin className="w-4 h-4 text-[#7ED321]" />
                      <span className="font-bold text-sm uppercase tracking-wider">Property for rent</span>
                    </div>
                    <p className="text-slate-500 font-medium text-lg">{property.specs} — {property.sqft}</p>
                    <p className="text-[#7ED321] font-black text-sm flex items-center gap-2 mt-1">
                      <span className="p-1.5 bg-[#7ED321]/10 rounded-lg">🐾</span> Dog and Cat Friendly
                    </p>
                  </div>
                  <button 
                    onClick={() => navigate(`/apply?city=${encodeURIComponent(property.title)}`)}
                    className="w-full py-5 bg-slate-900 text-white font-black rounded-2xl hover:bg-[#7ED321] hover:shadow-xl hover:shadow-[#7ED321]/30 transition-all flex items-center justify-center gap-3 group/btn"
                  >
                    Apply for this Property
                    <ArrowRight className="w-5 h-5 group-hover/btn:translate-x-1 transition-transform" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          {!isSearching && !showMore && (
            <motion.div 
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              className="mt-20 text-center"
            >
              <button 
                onClick={() => setShowMore(true)}
                className="px-12 py-6 bg-white border-2 border-slate-100 text-slate-900 font-black rounded-3xl hover:border-[#7ED321] hover:text-[#7ED321] transition-all shadow-xl shadow-slate-200/50 flex items-center gap-3 mx-auto group"
              >
                View all Property
                <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
              </button>
            </motion.div>
          )}

          {isSearching && featuredProperties.length === 0 && (
            <div className="text-center py-24 bg-slate-50 rounded-[3rem] border-2 border-dashed border-slate-200">
              <p className="text-2xl font-black text-slate-400">No properties found matching your search.</p>
            </div>
          )}
        </div>
      </section>

      {/* Unified Locations Section */}
      <section id="locations" className="py-24 px-4 bg-slate-50/50">
        <div className="max-w-[1400px] mx-auto">
          <div className="text-center mb-12 sm:mb-20">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-[10px] sm:text-sm font-black bg-[#7ED321]/10 text-[#7ED321] mb-4 sm:mb-6 uppercase tracking-widest border border-[#7ED321]/20">
              🇺🇸 Available Nationwide
            </div>
            <h2 className="text-3xl sm:text-5xl md:text-6xl font-black text-slate-900 tracking-tight mb-4">Find Your Home Anywhere</h2>
            <p className="text-lg sm:text-xl text-slate-500 font-bold max-w-2xl mx-auto px-4">From popular metropolitan centers to quiet suburban neighborhoods — explore quality rentals in every state.</p>
          </div>

          <div className="space-y-24">
            {/* Featured Section */}
            <div>
              <div className="flex items-center justify-between mb-10 px-4">
                <h3 className="text-3xl font-black text-slate-900">Featured Locations</h3>
                <div className="hidden md:flex gap-4">
                  <button className="p-4 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-all shadow-sm"><ArrowRight className="w-6 h-6 rotate-180 text-slate-300" /></button>
                  <button className="p-4 rounded-2xl border border-slate-100 hover:bg-slate-50 transition-all shadow-sm"><ArrowRight className="w-6 h-6 text-[#7ED321]" /></button>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {POPULAR_CITIES.map((city, i) => (
                  <motion.div 
                    key={city.name}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    onClick={() => navigate(`/apply?city=${city.name}`)}
                    className="group cursor-pointer bg-white rounded-[2.5rem] border border-slate-100 shadow-2xl shadow-slate-200/40 overflow-hidden hover:-translate-y-2 transition-all duration-500"
                  >
                    <div className="h-[320px] overflow-hidden">
                      <img 
                        src={city.image} 
                        alt={city.name} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                    </div>
                    <div className="p-10 text-center bg-white border-t border-slate-50">
                      <h3 className="text-3xl font-black text-slate-900 mb-2 group-hover:text-[#7ED321] transition-colors">{city.name}</h3>
                      <p className="text-sm font-black text-slate-400 uppercase tracking-widest">{city.state}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* All States Grid */}
            <div>
              <div className="mb-10 px-4 text-center md:text-left">
                <h3 className="text-3xl font-black text-slate-900">Browse by State</h3>
                <p className="text-slate-500 font-bold mt-2">Find exclusive listings across all 50 states</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
                {ALL_STATES.map((state, i) => (
                  <motion.div 
                    key={state.abbr}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: (i % 4) * 0.05 }}
                    onClick={() => navigate(`/apply?state=${state.name}`)}
                    className="group cursor-pointer bg-white rounded-[2rem] border border-slate-100 shadow-xl shadow-slate-200/20 overflow-hidden hover:-translate-y-2 transition-all duration-500"
                  >
                    <div className="h-48 overflow-hidden relative">
                      <img 
                        src={state.image} 
                        alt={state.name} 
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-slate-900/10 group-hover:bg-transparent transition-colors" />
                    </div>
                    <div className="p-8 flex items-center justify-between">
                      <div>
                        <h3 className="text-xl font-black text-slate-900 group-hover:text-[#7ED321] transition-colors">{state.name}</h3>
                        <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{state.abbr}</p>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center group-hover:bg-[#f2fbe9] transition-colors">
                        <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-[#7ED321]" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
          
          <div className="text-center mt-24">
            <Link
              to="/apply"
              className="inline-flex items-center justify-center px-12 py-6 bg-[#7ED321] hover:bg-[#6fba1d] text-white font-black rounded-2xl shadow-2xl shadow-[#7ED321]/20 transition-all text-2xl"
            >
              Start Your Journey
            </Link>
          </div>
        </div>
      </section>

    </div>
  );
}
