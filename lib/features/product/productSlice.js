// import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

// export const fetchProducts = createAsyncThunk('product/fetchProducts',
//     async({storeId},thunkAPI) =>{
//         try{
//             const{data} = await axios.get('/api/products'+(storeId ? `?storeId=${storeId}`: ''));
//             return data.products;

//         }
//         catch(error){
//             return thunkAPI.rejectWithValue(error.response.data);

//         }
//     }
// )

// const productSlice = createSlice({
//     name: 'product',
//     initialState: {
//         list: [],
//     },
//     reducers: {
//         setProduct: (state, action) => {
//             state.list = action.payload
//         },
//         clearProduct: (state) => {
//             state.list = []
//         }
//     },
//     extraReducers:(builder) =>{
//         builder.addCase(fetchProducts.fulfilled,(state,action)=>{
//             state.list = action.payload
//         })
//     }

// })

// export const { setProduct, clearProduct } = productSlice.actions

// export default productSlice.reducer




import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

export const fetchProducts = createAsyncThunk(
    'product/fetchProducts',
    async ({ storeId } = {}, thunkAPI) => {
        try {
            const url = storeId
                ? `/api/products?storeId=${encodeURIComponent(storeId)}`
                : '/api/products';

            const { data } = await axios.get(url);

            return data.products || [];
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message ||
                error.message ||
                'Failed to fetch products'
            );
        }
    }
);

const productSlice = createSlice({
    name: 'product',

    initialState: {
        list: [],
        loading: false,
        error: null,
    },

    reducers: {
        setProduct: (state, action) => {
            state.list = action.payload;
        },

        clearProduct: (state) => {
            state.list = [];
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })

            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.list = action.payload;
            })

            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { setProduct, clearProduct } = productSlice.actions;

export default productSlice.reducer;
