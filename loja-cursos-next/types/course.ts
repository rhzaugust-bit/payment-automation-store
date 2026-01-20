export type CourseLevel = 'beginner' | 'intermediate' | 'advanced';

export interface Course {
  id: string;
  title: string;
  slug: string;
  price: number;
  description: string;
  level: CourseLevel;
  duration: string;
  category: string;
  thumbnail: string;
}
