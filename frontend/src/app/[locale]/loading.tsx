export default function Loading() {
  return (
    <div className="flex flex-col w-full bg-dark-bg min-h-screen">
      {/* Banner Skeleton */}
      <div className="w-full h-48 md:h-64 lg:h-80 bg-gray-900 animate-pulse"></div>

      <div className="container mx-auto px-4 py-8">
        
        {/* Trending Title Skeleton */}
        <div className="flex items-center justify-between mb-6">
          <div className="w-48 h-8 bg-gray-800 rounded animate-pulse"></div>
        </div>
        
        {/* Trending Cards Skeleton */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="bg-gray-800 rounded-xl aspect-[2/1] animate-pulse"></div>
          ))}
        </div>

        {/* Categories Skeleton */}
        <div className="flex gap-3 mb-8">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="w-24 h-10 bg-gray-800 rounded-full animate-pulse"></div>
          ))}
        </div>

        {/* Grid Skeleton */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-3 md:gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((i) => (
            <div key={i} className="bg-gray-800 rounded-xl aspect-square animate-pulse"></div>
          ))}
        </div>

      </div>
    </div>
  );
}
