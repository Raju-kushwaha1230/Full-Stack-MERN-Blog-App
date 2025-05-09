import React from 'react'
import { Formik, FormikProvider, useFormik } from 'formik'
import * as Yup from 'yup'
import axios from 'axios'
import { data } from 'react-router-dom'
import { useNavigate } from 'react-router-dom'
import {} from '../helper/AuthContext'
import { useContext } from 'react'
import { AuthCOntext } from '../helper/AuthContext'

const Login = () => {
     
    const {authState , setauthState } = useContext(AuthCOntext)
    const navigate = useNavigate()
    const formik = useFormik({
        initialValues: {
            username: "",
            password: ""
        },
        validationSchema: Yup.object({
            username: Yup.string().max(15, "Must be 15 characters or less!").required('Required'),
            password: Yup.string().min(8, "Must be 8 character or more!").required("Required")
        }),
        onSubmit: value => {
            axios.post("http://localhost:3001/auth/login",value).then((response )=>{
                // console.log(value);
                // console.log(response.data);
                
               
                if(response.data.error){
                    alert(response.data.error)
                }
                else{
                    localStorage.setItem("accessToken", response.data.token)
                    setauthState({username:response.data.username, id:response.data.id, status:true})
                    
                   
                    navigate('/');
                }
               
               
            })
        }

    })
    return (
        <>
            <div className='pt-26  flex items-center flex-col min-h-screen bg-yellow-100'>
                <h2 className='text-4xl font-semibold font-mono'>Sign In Here!</h2>
                <form onSubmit={formik.handleSubmit} className='flex flex-col rounded-lg gap-4 justify-center items-center p-6 bg-indigo-100 min-h-[60vh] min-w-3xl'>
                    <div className='flex flex-row items-center justify-center w-full  gap-3'>
                        <label htmlFor="username" className='text-lg font-bold font-mono'>Username</label>
                        <input type="text" className='p-2 w-1/3 outline-cyan-300 outline-2 rounded-lg focus:outline-cyan-500  ' name='username' placeholder='Ex..mighty' onChange={formik.handleChange} onBlur={formik.handleBlur} value={formik.values.username} />

                    </div>
                    <div>
                        {formik.touched.username && formik.errors.username ? (
                            <div>{formik.errors.username}</div>) : null}
                    </div>
                    <div className='flex flex-row items-center justify-center w-full  gap-3'>
                        <label className='text-lg font-bold font-mono' htmlFor="password">Password</label>
                        <input className='p-2 w-1/3 outline-cyan-300 outline-2 rounded-lg focus:outline-cyan-500  ' type="password" name='password' placeholder='Ex.. raju@123' onChange={formik.handleChange} onBlur={formik.handleBlur} value={formik.values.password} />
                  
                    </div>
                    <div>
                    {formik.touched.password && formik.errors.password ? (
                            <div className='text-danger'>{formik.errors.password}</div>) : null}
                    </div>
                    <button type='submit' className='p-2 px-6 bg-cyan-400 rounded-lg hover:cursor-pointer hover:bg-cyan-500 '>Sign IN</button>
                </form>
            </div>
        </>
    )
}

export default Login