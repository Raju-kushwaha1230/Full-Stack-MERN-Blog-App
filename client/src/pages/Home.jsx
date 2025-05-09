import React from 'react'
import axios from 'axios'
import { useEffect, useState, useContext } from 'react'
import { useNavigate } from 'react-router-dom'
import { AuthCOntext } from '../helper/AuthContext'
import { Link } from 'react-router-dom'
const Home = () => {

  const [setpost, setsetpost] = useState([])
  const { authState } = useContext(AuthCOntext)
  const navigate = useNavigate()
  const [likes, setlikes] = useState('')




  const history = useNavigate();

  const handleLike = (PostId) => {
    axios.post("http://localhost:3001/likes", { PostId: PostId }, {
      headers: {
        accessToken: localStorage.getItem("accessToken")
      }

    }).then((response) => {

      setsetpost(setpost.map((post) => {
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

  useEffect(() => {

    if (localStorage.getItem("accessToken")) {
      axios.get('http://localhost:3001/posts').then((response) => {
        // console.log(response.data);
        setsetpost(response.data)

      })
    } else {
      navigate('/login')
    }



  }, [])

  return (<>
    <div className='bg-green-400 '>
      <div className='  pt-20  flex flex-col items-center p-3 relative top-0 left-0 w-full bg-amber-300  z-2  rounded-b-full         '>
        <h1 className='text-4xl font-semibold   text-yellow-500 text-center'>Welcome</h1>

      </div>
    </div>

    <div className='min-h-screen pt-2  bg-green-400 '>

      {setpost && setpost.map((item, index) => {
        return (<div className=' ' key={index}>
          <div key={index} className='  flex flex-col min-w-[60vw] min-h-[80vh] justify-between bg-sky-200 rounded-2xl  m-2 w-[50%] mx-auto   outline-1 outline-slate-400 hover:outline-slate-400 hover:outline-2' >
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
                  {/* <div className='h-0.5 bg-yellow-900'></div> */}
                </div>
                <div className=''>
                  <p className='min-h-[60%] flex '>{item.postText}</p>
                </div>

              </div>
            </div>

            <div className='h-0.5 bg-yellow-900'></div>
            <div className='flex flex-col'>

              <div className='p-2'>

              </div>
              <div className='w-full flex gap-4 rounded-b-2xl text-center  min-h-6 p-2 '>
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
        )
      })}
    </div>
  </>
  )
}

export default Home