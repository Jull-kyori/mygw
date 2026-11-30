export type FeaturedProject = { repo: string; title?: string; description?: string; image?: string; demo?: string; tech?: string[] };

// Isi dengan nama repository GitHub yang ingin ditonjolkan.
export const featuredProjects: FeaturedProject[] = [
  { repo: 'Deepfake-Detection-Transfer-Learning-Benchmark', title: 'Deepfake Detection', description: 'Riset deteksi video manipulasi dengan transfer learning.', tech: ['Python', 'TensorFlow', 'Keras', 'Deep Learning'] },
  { repo: 'bakesbangpol-po', title: 'Bakesbangpol Ponorogo', description: 'Portal informasi publik dan pembaruan website instansi.', tech: ['HTML', 'Tailwind CSS', 'Node.js', 'Express'] },
  { repo: 'Taskflow-ai', title: 'TaskFlow AI', description: 'Aplikasi pengelolaan tugas berbantuan kecerdasan buatan.', tech: ['Next.js', 'TypeScript', 'Framer Motion'] },
];
