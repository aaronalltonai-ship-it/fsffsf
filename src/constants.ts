import { 
  Utensils, GlassWater, Bath, CarFront, Baby, 
  Smile, Frown, Bed, MessageSquarePlus, 
  Bandage, Stethoscope, User, Users, 
  MapPin, School, Trees
} from "lucide-react";

export const AAC_CATEGORIES = [
  { id: 'essentials', label: 'Needs' },
  { id: 'feelings', label: 'Feelings' },
  { id: 'people', label: 'People' },
  { id: 'places', label: 'Places' },
];

export const DEFAULT_AAC_ITEMS = [
  // Essentials
  { id: 'hungry', label: 'Hungry', icon: Utensils, category: 'essentials', color: 'bg-orange-100 text-orange-600 border-orange-200' },
  { id: 'thirsty', label: 'Thirsty', icon: GlassWater, category: 'essentials', color: 'bg-blue-100 text-blue-600 border-blue-200' },
  { id: 'bathroom', label: 'Bathroom', icon: Bath, category: 'essentials', color: 'bg-green-100 text-green-600 border-green-200' },
  { id: 'sleepy', label: 'Sleep', icon: Bed, category: 'essentials', color: 'bg-slate-100 text-slate-600 border-slate-200' },
  { id: 'pain', label: 'Ouchie', icon: Bandage, category: 'essentials', color: 'bg-red-100 text-red-600 border-red-200' },
  { id: 'sick', label: 'Sick', icon: Stethoscope, category: 'essentials', color: 'bg-rose-100 text-rose-600 border-rose-200' },
  { id: 'play_car', label: 'Toy Car', icon: CarFront, category: 'essentials', color: 'bg-purple-100 text-purple-600 border-purple-200' },
  { id: 'play_doll', label: 'Doll', icon: Baby, category: 'essentials', color: 'bg-pink-100 text-pink-600 border-pink-200' },
  
  // Feelings
  { id: 'happy', label: 'Happy', icon: Smile, category: 'feelings', color: 'bg-yellow-100 text-yellow-600 border-yellow-200' },
  { id: 'sad', label: 'Sad', icon: Frown, category: 'feelings', color: 'bg-indigo-100 text-indigo-600 border-indigo-200' },
  
  // People
  { id: 'mom', label: 'Mom', icon: User, category: 'people', color: 'bg-teal-100 text-teal-600 border-teal-200' },
  { id: 'dad', label: 'Dad', icon: Users, category: 'people', color: 'bg-cyan-100 text-cyan-600 border-cyan-200' },

  // Places
  { id: 'home', label: 'Home', icon: MapPin, category: 'places', color: 'bg-emerald-100 text-emerald-600 border-emerald-200' },
  { id: 'school', label: 'School', icon: School, category: 'places', color: 'bg-blue-100 text-blue-600 border-blue-200' },
  { id: 'outside', label: 'Outside', icon: Trees, category: 'places', color: 'bg-lime-100 text-lime-600 border-lime-200' },

  { id: 'more', label: 'More', icon: MessageSquarePlus, category: 'essentials', color: 'bg-indigo-100 text-indigo-600 border-indigo-200' },
];
