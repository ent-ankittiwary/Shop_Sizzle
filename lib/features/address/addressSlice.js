// import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'


// //fetch Address utlity

// export const fetchAddress = createAsyncThunk('address/fetchAddress',async({getToken},thunkAPI)=>{
//     try{
//         const token = await getToken();
//         const data =await axios.get('/api/address',{headers:{
//             Authorization:`Bearer ${token}`}})
//         return data? data.addresses : [{}]
//     }catch(error){
//         return thunkAPI.rejectWithValue(error.response.data);
//     }
// })

// const addressSlice = createSlice({
//     name: 'address',
//     initialState: {
//         list: [],
//     },
//     reducers: {
//         addAddress: (state, action) => {
//             state.list.push(action.payload)
//         },
//     },
//     extraReducers:(builder)=>{
//         builder.addCase(fetchAddress.fulfilled,(state,action)=>{
//             state.list = action.payload;

//         })

//     }
// })

// export const { addAddress } = addressSlice.actions

// export default addressSlice.reducer


// import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
// import axios from 'axios';

// Fetch addresses utility
// export const fetchAddress = createAsyncThunk(
//     'address/fetchAddress',
//     async ({ token }, thunkAPI) => {
//         try {
//             const { data } = await axios.get('/api/address', {
//                 headers: {
//                     Authorization: `Bearer ${token}`,
//                 },
//             });

//             return data.addresses || [];
//         } catch (error) {
//             return thunkAPI.rejectWithValue(
//                 error.response?.data?.error || error.message || 'Failed to fetch addresses'
//             );
//         }
//     }
// );

// export const fetchAddress = createAsyncThunk('address/fetchAddress',async({getToken},thunkAPI)=>{
//     try{
//         const token = await getToken(); 
//         const data =await axios.get('/api/address',{headers:{
//             Authorization:`Bearer ${token}`}})
//          console.log('API Address Response:', data);
//          // IMPORTANT: Axios response structure is response.data.addresses
//             const addresses = response.data?.addresses;

//             console.log('Fetched Addresses:', addresses);

//             return Array.isArray(addresses) ? addresses : [];

//     }catch(error){
//         return thunkAPI.rejectWithValue(error?.response?.data?.error || error.message);
//     }
// })

// const addressSlice = createSlice({
//     name: 'address',

//     initialState: {
//         list: [],
//         loading: false,
//         error: null,
//     },

//     reducers: {
//         addAddress: (state, action) => {
//             state.list.push(action.payload);
//         },
//     },

//     extraReducers: (builder) => {
//         builder
//             .addCase(fetchAddress.pending, (state) => {
//                 state.loading = true;
//                 state.error = null;
//             })

//             .addCase(fetchAddress.fulfilled, (state, action) => {
//                 state.loading = false;
//                 state.list = action.payload;
//             })

//             .addCase(fetchAddress.rejected, (state, action) => {
//                 state.loading = false;
//                 state.error = action.payload || 'Unable to fetch addresses';
//             });
//     },
// });

// export const { addAddress } = addressSlice.actions;

// export default addressSlice.reducer;



// import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
// import axios from 'axios';

// // Fetch addresses from database
// export const fetchAddress = createAsyncThunk(
//     'address/fetchAddress',
//     async ({ token }, thunkAPI) => {
//         try {
//             const response = await axios.get('/api/address', {
//                 headers: {
//                     Authorization: `Bearer ${token}`,
//                 },
//             });

//             // Extract addresses from Axios response
//             const addresses = response.data?.addresses;

//             console.log('Fetched addresses:', addresses);

//             if (!Array.isArray(addresses)) {
//                 throw new Error('Invalid address response from API');
//             }

//             return addresses;

//         } catch (error) {
//             console.error('Fetch address error:', error);

//             return thunkAPI.rejectWithValue(
//                 error.response?.data?.error ||
//                 error.message ||
//                 'Failed to fetch addresses'
//             );
//         }
//     }
// );

// const addressSlice = createSlice({
//     name: 'address',

//     initialState: {
//         list: [],
//         loading: false,
//         error: null,
//     },

//     reducers: {
//         addAddress: (state, action) => {
//             state.list.push(action.payload);
//         },
//     },

//     extraReducers: (builder) => {
//         builder
//             .addCase(fetchAddress.pending, (state) => {
//                 state.loading = true;
//                 state.error = null;
//             })

//             .addCase(fetchAddress.fulfilled, (state, action) => {
//                 state.loading = false;
//                 state.list = action.payload;

//                 console.log('Redux addresses:', state.list);
//             })

//             .addCase(fetchAddress.rejected, (state, action) => {
//                 state.loading = false;
//                 state.error = action.payload;
//             });
//     },
// });

// export const { addAddress } = addressSlice.actions;

// export default addressSlice.reducer;



import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import axios from 'axios';

// Fetch all saved addresses
export const fetchAddress = createAsyncThunk(
    'address/fetchAddress',
    async ({ token }, thunkAPI) => {
        try {
            const response = await axios.get('/api/address', {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const addresses = response.data?.addresses;

            if (!Array.isArray(addresses)) {
                throw new Error('Invalid address response');
            }

            console.log('Fetched addresses:', addresses);

            return addresses;
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.error ||
                error.message ||
                'Failed to fetch addresses'
            );
        }
    }
);

const addressSlice = createSlice({
    name: 'address',

    initialState: {
        list: [],
        loading: false,
        error: null,
    },

    reducers: {
        addAddress: (state, action) => {
            state.list.push(action.payload);
        },
    },

    extraReducers: (builder) => {
        builder
            .addCase(fetchAddress.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchAddress.fulfilled, (state, action) => {
                state.loading = false;
                state.list = action.payload;
            })
            .addCase(fetchAddress.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload;
            });
    },
});

export const { addAddress } = addressSlice.actions;

export default addressSlice.reducer;
