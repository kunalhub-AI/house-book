import { Testimonial } from '../types';

export const testimonials: Testimonial[] = [
  {
    id: 'test-1',
    clientName: 'Clara & Henrik Lindqvist',
    clientRole: 'Architectural Collectors',
    propertyPurchased: 'The Aurelia Pavilion, Beverly Hills',
    location: 'Los Angeles, CA',
    rating: 5,
    quote:
      'ESTATELY understood what we were searching for before we could fully articulate it. From private twilight viewings to transparent negotiations, every detail felt calm, unhurried, and deeply personal.',
    image: '/images/clients/client-1.jpg',
  },
  {
    id: 'test-2',
    clientName: 'David Park',
    clientRole: 'Founding Partner, Meridian Ventures',
    propertyPurchased: 'Mercer Sky Penthouse, Tribeca',
    location: 'New York, NY',
    rating: 5,
    quote:
      'I have acquired residences in four countries, yet the precision and architectural literacy of the ESTATELY team is unmatched. Julian guided us effortlessly into an off-market penthouse that exceeded every expectation.',
    image: '/images/clients/client-2.jpg',
  },
  {
    id: 'test-3',
    clientName: 'Sophia Castellanos',
    clientRole: 'Creative Director',
    propertyPurchased: 'The Belvedere Residence, Montecito',
    location: 'Montecito, CA',
    rating: 5,
    quote:
      'Every property ESTATELY showed us had soul, light, and genuine craftsmanship. There was zero pressure—just thoughtful curation and complete transparency from first tour to closing day.',
    image: '/images/clients/client-3.jpg',
  },
  {
    id: 'test-4',
    clientName: 'Arthur Pendelton',
    clientRole: 'Principal Architect',
    propertyPurchased: 'Glasshouse Atelier, Aspen',
    location: 'Aspen, CO',
    rating: 5,
    quote:
      'As an architect, I am exacting about proportion, materials, and provenance. ESTATELY speaks that language fluently and connected our family with a rare mountain sanctuary we plan to hold for generations.',
    image: '/images/clients/client-4.jpg',
  },
];
