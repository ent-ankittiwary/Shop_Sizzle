'use client'
import React, { useState } from 'react'
import Title from './Title'
import ProductCard from './ProductCard'
import { useSelector } from 'react-redux'
import Loading from './Loading'

const LatestProducts = () => {


    const displayQuantity = 4
    const products = useSelector(state => state.product.list);
    const loading = useSelector(state=>state.product.loading);

    return (
        <div className='px-6 my-30 max-w-6xl mx-auto'>
            <Title title='Latest Products' description={`Showing ${products.length < displayQuantity ? products.length : displayQuantity} of ${products.length} products`} href='/shop' />
            <div className='mt-12 grid grid-cols-2 sm:flex flex-wrap gap-6 justify-between'>
                          {loading ? (
                    Array.from({ length: displayQuantity }).map((_, index) => (
                        <div
                            key={index}
                            className='w-full sm:w-[calc(50%-12px)] lg:w-[calc(25%-18px)] animate-pulse'
                        >
                            <div className='w-full aspect-square rounded-xl bg-gray-200' />

                            <div className='mt-4 space-y-3'>
                                <div className='h-4 w-3/4 rounded bg-gray-200' />
                                <div className='h-4 w-1/2 rounded bg-gray-200' />
                                <div className='h-5 w-1/3 rounded bg-gray-200' />
                            </div>
                        </div>
                    ))
                ) : products.length > 0 ? (
                    products.slice().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, displayQuantity).map((product, index) => (
                        <ProductCard key={product.id || index} product={product} />
                    ))
                ) : (
                    <div className='col-span-2 w-full text-center py-12 text-gray-500'>
                        No products available at the moment.
                    </div>
                )}
            </div>
        </div>
    )
}

export default LatestProducts