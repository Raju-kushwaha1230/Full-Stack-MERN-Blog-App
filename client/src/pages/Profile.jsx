import React, { useState, useEffect, useContext } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { Link } from 'react-router-dom'
import { AuthCOntext } from '../helper/AuthContext'
import { useNavigate } from 'react-router-dom'
const Profile = () => {
  const { id } = useParams()
  const [user, setuser] = useState("")
  const [post, setpost] = useState("")
  const [likes, setlikes] = useState('')

  const { authState } = useContext(AuthCOntext)
  const navigate = useNavigate()

  useEffect(() => {
    axios.get(`http://localhost:3001/auth/${id}`).then((response) => {
      console.log(response.data);
     
      setuser(response.data)
    })



    axios.get(`http://localhost:3001/posts/post/${id}`).then((response) => {
      setpost(response.data)
      console.log(response.data);
    })

   
   

  }, [])


    
  const handleLike = (PostId) => {
    axios.post("http://localhost:3001/likes", { PostId: PostId }, {
      headers: {
        accessToken: localStorage.getItem("accessToken")
      }

    }).then((response) => {

      setpost(post.map((post) => {
        if (post.id === PostId) {
          if (response.data.liked) {
            setlikes(response.data.liked)

            return { ...post, Likes: [...post.Likes, 0] }
          }
          else {
            setlikes(response.data.liked)
            const likesArray = post.Likes
            likesArray.pop()
            return { ...post, Likes: likesArray }
          }
          ;
        }
        else {
          return post;
        }

      }))

    })

  }
  

  return (

    <>
      <div className='  pt-20  flex flex-col items-center p-1 fixed top-0 left-0 w-full bg-amber-300  z-2  rounded-b-full         '>
        {user && user.map((user, index) => {
          return (
            <div key={index} className='flex flex-col items-center justify-center gap-1 '>
              <h1 className='text-3xl font-bold text-gray-700'>Username  : @{user.username}</h1>

              {authState.username === user.username && (

                <button className='bg-blue-600 rounded-lg p-2 hover:cursor-pointer ' onClick={() => { navigate('/changepassword') }}>Change Password</button>
              )}


            </div>
          )
        })}



      </div>
      <div className='pt-30 bg-green-400 pb-10 '>


        {post && post.map((item, index) => {
          return (
            <div key={index} className=' bg-green-400  mt-10 '>
              <div className=' ' key={index}>
                <div key={index} className='  flex flex-col min-w-[60vw] min-h-[80vh] justify-between bg-sky-200 rounded-2xl   w-[50%] mx-auto   outline-1 outline-slate-400 hover:outline-slate-400 hover:outline-2' >
                  <div className='h-full'>
                    <div className='flex flex-row gap-3 hover:cursor-pointer bg- min-h-16 items-center rounded-t-2xl p-3' >
                      <Link to={`/profile/${item.UserId}`}><p className='font-bold text-xl font-sans hover:underline '>@{item.username}</p></Link>

                      <p className='text-sm text-slate-500'>created At {item.createdAt}</p>
                      <p className='text-sm text-slate-500'> Updated At {item.updatedAt}</p>

                    </div>
                    <div className='h-0.5 bg-yellow-900'></div>
                    <div className='p-2 flex flex-col gap-3  min-h-80 hover:cursor-pointer' onClick={() => { history(`/post/${item.id}`) }}>
                      <div>
                        <h2 className='p-1 font-semibold text-xl font-mono min-h-[10vh]'>{item.title}</h2>
                        <div className='h-0.5 bg-yellow-600'></div>
                      </div>
                      <div className=''>
                        <p className='min-h-[60%] flex '>{item.postText}</p>
                      </div>

                    </div>
                  </div>


                  <div className='flex flex-col'>

                    <div className='h-0.5 bg-yellow-900'></div>
                    <div className='w-full flex gap-4 rounded-b-2xl text-center  min-h-2 p-2 '>
                      <p>Comments</p>

                      <button className=' hover:cursor-pointer p-1 px-4 flex items-center outline-2 outline-blue-500 bg-blue-400 rounded-lg' onClick={() => handleLike(item.id)}><lord-icon
                  src="https://cdn.lordicon.com/aydxrkfl.json"
                  trigger="hover"
                  style={{ "width": "25px", "height": "25px" }}>
                </lord-icon> {item.Likes.length}</button>
                    


                    </div>
                  </div>

                </div>
              </div>

            </div>

          )
        })}
      </div>

    </>
  )
}

export default Profile