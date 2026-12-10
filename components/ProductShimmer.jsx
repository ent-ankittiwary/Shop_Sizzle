
export default function ProductShimmer() {
    return (
        <div className="animate-pulse space-y-10">

            {/* Breadcrumb shimmer */}
            <div className="h-4 w-64 bg-gray-200 rounded mt-8 mb-5" />

            {/* Product details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

                {/* Product image */}
                <div className="space-y-4">
                    <div className="w-full aspect-square bg-gray-200 rounded-xl" />

                    <div className="flex gap-3">
                        {[1, 2, 3, 4].map((item) => (
                            <div
                                key={item}
                                className="w-16 h-16 bg-gray-200 rounded-lg"
                            />
                        ))}
                    </div>
                </div>

                {/* Product information */}
                <div className="space-y-5 py-3">

                    <div className="h-7 w-3/4 bg-gray-200 rounded" />

                    <div className="h-4 w-1/3 bg-gray-200 rounded" />

                    <div className="h-8 w-32 bg-gray-200 rounded" />

                    <div className="space-y-2">
                        <div className="h-3 w-full bg-gray-200 rounded" />
                        <div className="h-3 w-full bg-gray-200 rounded" />
                        <div className="h-3 w-4/5 bg-gray-200 rounded" />
                    </div>

                    <div className="h-12 w-40 bg-gray-200 rounded-lg" />

                    <div className="h-12 w-full bg-gray-200 rounded-lg" />

                    <div className="space-y-3 pt-5">
                        <div className="h-4 w-1/2 bg-gray-200 rounded" />
                        <div className="h-4 w-2/3 bg-gray-200 rounded" />
                        <div className="h-4 w-1/2 bg-gray-200 rounded" />
                    </div>

                </div>
            </div>

            {/* Description and reviews shimmer */}
            <div className="space-y-5 pt-8">
                <div className="h-7 w-48 bg-gray-200 rounded" />

                <div className="space-y-3">
                    <div className="h-4 w-full bg-gray-200 rounded" />
                    <div className="h-4 w-full bg-gray-200 rounded" />
                    <div className="h-4 w-5/6 bg-gray-200 rounded" />
                    <div className="h-4 w-4/5 bg-gray-200 rounded" />
                </div>
            </div>

        </div>
    );
}
