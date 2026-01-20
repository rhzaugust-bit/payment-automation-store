export interface Course {
  id: string;
  title: string;
  price: number;
  description: string;
  level: 'beginner' | 'intermediate' | 'advanced';
  duration: string;
  thumbnail: string;
  category: string;
  slug: string;
}
