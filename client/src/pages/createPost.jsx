import React, { useContext, useEffect } from 'react'
import { useFormik } from 'formik'
import * as Yup from 'yup'
import { AuthCOntext } from '../helper/AuthContext'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'

const createPost = () => {
  const { authState } = useContext(AuthCOntext)
  const navigate = useNavigate()

  useEffect(() => {
    if (!localStorage.getItem("accessToken")) {
      navigate('/login')
    }


  }, [])



  const formik = useFormik({
    initialValues: {
      title: '',
      postText: '',
    },
    validationSchema: Yup.object({
      title: Yup.string().max(100, 'Must be 100 character or less ').required('Required'),
      postText: Yup.string().min(10, 'Must be 10 character or more').required('Required')
    }),
    onSubmit: (values) => {
      // alert(JSON.stringify(values, null, 2))
      axios.post("http://localhost:3001/posts", values, {
        headers: {
          accessToken: localStorage.getItem("accessToken")
        }
      }).then((Response) => {
        if (Response) {
          navigate('/')
          formik.resetForm()
        }
        else {
          alert('Post not Created')
        }
      })

    }
  })


  return (
    <>
      <div className='min-h-screen bg-green-400 '>
         <div className='bg-green- '>
          <div className='  pt-20  flex flex-col items-center p-3 relative top-0 left-0 w-full bg-amber-300  z-2  rounded-b-full         '>
            <h1 className='text-2xl font-semibold text-center'>Create Post</h1>

          </div>
        </div>
        <div className=' '>
          <form onSubmit={formik.handleSubmit} className='flex min-h-44  bg-cyan-100 w-[50%] mx-auto  mt-10 rounded-2xl p-10 flex-col items-center justify-center'>

            <div className='p-6 pb-0 min-h-20 flex flex-col items-center justify-center w-full'>
              <label className='font-sans text-lg font-semibold text-green-700' htmlFor="tittle">Post Title</label>
              <input className='focus:outline-blue-400 outline-cyan-400 border-cyan-300 border-2 p-1 w-[70%] rounded-xl' type="text" name='title' placeholder='Ex... title' onChange={formik.handleChange} onBlur={formik.handleBlur} value={formik.values.title} />
              <div>
                {formik.touched.title && formik.errors.title ? (
                  <div className='text-red-700 h-4'>{formik.errors.title}</div>
                ) : <div className='h-4'></div>}
              </div>
            </div>
            <div className='p-6 pb-0 flex flex-col items-center justify-center w-full'>
              <label className='font-sans text-lg font-semibold text-green-700' htmlFor="postText">Post Text</label>
              <input className='focus:outline-blue-400 outline-cyan-400 border-cyan-300 border-2 p-1 w-[70%] rounded-xl' type="text" name='postText' placeholder='Ex... post text' onChange={formik.handleChange} onBlur={formik.handleBlur} value={formik.values.postText} />
              {formik.touched.postText && formik.errors.postText ? (
                <div className='text-red-700 h-4'>{formik.errors.postText}</div>
              ) : <div className='h-4'></div>}
            </div>
            {/* <div className='p-6 pb-1 flex flex-col items-center justify-center w-full'>
          <label className='font-sans text-lg font-semibold text-green-700' htmlFor="">Username</label>
          <input className='focus:outline-blue-400 outline-cyan-400 border-cyan-300 border-2 p-1 w-[70%] rounded-xl' type="text" name='username' placeholder='Ex.. mighty@123' onChange={formik.handleChange} onBlur={formik.handleBlur} value={formik.values.username} />
          {formik.touched.username && formik.errors.username ? (
            <div className='text-red-700 h-4'>{formik.errors.username}</div>
          ) : <div className='h-4'></div>}
        </div> */}

            <button className='mt-3 outline-1 outline-cyan-700 hover:bg-emerald-300  p-2 px-5 hover:cursor-pointer rounded-lg' type='submit'>submit</button>
          </form>
        </div>
      </div>
    </>
  )
}

export default createPost