import React, { useContext, useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { useEffect } from 'react'
import { AuthCOntext } from '../helper/AuthContext'
import { useNavigate } from 'react-router-dom'
const Post = () => {
    const { authState } = useContext(AuthCOntext)
    const { id } = useParams()
    const [postId, setpostId] = useState('')
    const [post, setpost] = useState('')
    const [comment, setcomment] = useState("")
    const [newComment, setnewComment] = useState("")
    const navigate = useNavigate()
    const handleSubmit = () => {
        if (newComment.length < 5) {
            alert("Comment should be more than 5 characters")
            return
        }
        axios.post("http://localhost:3001/comments", { commentText: newComment, PostId: id },
            {
                headers: {
                    accessToken: localStorage.getItem("accessToken")
                }
            }
        ).then((response) => {


            if (response.data.error) {
                alert(response.data.error)
                console.log(response.data.error);
            }
            else {

                const commentToadd = { commentText: newComment, username: response.data.username }
                setcomment([...comment, commentToadd])
                setnewComment("")
            }

        })
    }

    const handleDelete = (id) => {
        axios.delete(`http://localhost:3001/comments/${id}`, {
            headers: {
                accessToken: localStorage.getItem("accessToken")
            }
        }).then((response) => {
            if (response.data.error) {
                alert(response.data.error)
            }
            else {
                setcomment(comment.filter((item) => item.id !== id))
            }

        })
    }

    const handleEdit = (id) => {
        axios.put(`http://localhost:3001/comments/${id}`,
            { commentText: newComment }
            , {
                headers: {
                    accessToken: localStorage.getItem("accessToken")
                }
            }).then((response) => {
                alert("Comment updated successfully")
            })


    }

    useEffect(() => {

        axios.get(`http://localhost:3001/posts/${id}`).then(async (response) => {
            const post = response.data
            // console.log(post);
            // console.log(post)
            console.log(post.username);
            const PostId = post.id

            setpostId(PostId)
            // console.log(PostId);
            setpost(post)

        })

        axios.get(`http://localhost:3001/comments/${id}`).then(async (response) => {
            const comments = await response.data
            console.log(response.data);
            // console.log(comments);

            setcomment(comments)
        })
    }, [])


    const handleDeletePost = (id) => {
        axios.delete(`http://localhost:3001/posts/${id}`, {
            headers: {
                accessToken: localStorage.getItem("accessToken")
            }

        }).then((response) => {
            if (response.data.error) {
                alert(response.data.error)
            }
            else {

                navigate("/")
            }
        })

    }
    const EditPost = (option) => {
        if (option === "title") {

            const title = prompt("Enter new Title")
            if (title.length < 5) {
                alert("Title should be more than 5 characters")
                return
            }
            axios.put("http://localhost:3001/posts/title", { newTitle: title, id: postId }, {
                headers: {
                    accessToken: localStorage.getItem("accessToken")
                }
            }).then((response) => {
                console.log(response.data);
                setpost({ ...post, title: response.data })


            })
        }
        else {

            const postText = prompt("Enter new Post Text")
            if (postText.length < 5) {
                alert("Post text should be more than 5 characters")
                return
            }
            axios.put("http://localhost:3001/posts/postText", { newpostText: postText, id: postId }, {
                headers: {
                    accessToken: localStorage.getItem("accessToken")
                }
            }).then((response) => {
                console.log(response.data);
                setpost({ ...post, postText: response.data })

            })

        }
    }

    return (
        <div>

            {post && <>
                <div className='bg-violet-50 min-h-screen pt-28 mb-10'>

                    <div className=' flex   min-h-[70vh] justify-around  min-w-[80vw]   w-[50%] mx-auto hover:cursor-pointer   rounded-2xl  ' >

                        <div className='flex max-h-[80vh] w-1/2 flex-col rounded-lg   gap-3   hover:cursor-pointer outline-1 outline-slate-400' >

                            <div className='flex  gap-4 items-center h-10 p-6 bg-yellow-200  '>
                                <p className='font-bold text-xl'>@{post.username}</p>
                                <p className='text-sm text-slate-500'>created At {post.createdAt}</p>
                                {post.username === authState.username && <><button onClick={() => { handleDeletePost(post.id) }} className='bg-red-600 p-2 rounded-lg hover:cursor-pointer hover:bg-red-700 '>Delete Post</button>

                                </>}
                            </div>

                            <div className='flex flex-col h-full  '>
                                <div className='p-2 min-h-10 flex  justify-between' >
                                    <div className='max-w-[85%]'>
                                        <h2 className='bg-red'>{post.title}</h2>
                                    </div>
                                    <div className='max-w-[15%] max-h-10'>
                                        {post.username === authState.username && (
                                            <button className=' bg-blue-600 p-1 rounded-lg hover:cursor-pointer' onClick={() => {
                                                post.username === authState.username &&
                                                    EditPost("title")
                                            }}>Edit Title</button>
                                        )}
                                    </div>
                                </div>
                                <div className='h-0.5 bg-yellow-900 '></div>

                                <div className='p-2 min-h-90 bg-yellow flex justify-between'>
                                    <div className='max-w-[80%]'>
                                        <p >{post.postText}</p>
                                    </div>
                                    <div className='max-w-[20%] max-h-10'>
                                        {post.username === authState.username && (


                                            <button onClick={() => {
                                                post.username === authState.username && EditPost("postText")
                                            }} className=' bg-blue-600 p-1 rounded-lg hover:cursor-pointer'  >Edit PostText</button>

                                        )}
                                    </div>


                                </div>
                            </div>


                        </div>


                        <div className='  w-1/2  rounded-r-lg flex p-6  flex-col justify-between'>
                            <div className='bg-violet-30  flex flex-col min-h-16 '>
                                <input value={newComment} onChange={(e) => { setnewComment(e.target.value) }} type="text" className='focus:outline-blue-300 p-2 border-2 border-blue-200 w-full bg-white rounded-lg' placeholder='Comments...' />
                                <button onClick={handleSubmit} className=' p-2 bg-blue-400 w-1/3 mx-auto m-2 rounded-lg hover:cursor-pointer hover:bg-blue-500'>Add comment</button>
                            </div>
                            <div className='flex flex-col ' >
                                <h1 className='text-2xl font-semibold text-center'>Comments</h1>
                                {comment && comment.map((item, index) => {
                                    return (
                                        <div key={index} className=' p-4 text-lg w-full bg-white m-1 rounded-lg outline-slate-400 outline-1 ' >
                                            <div className='flex justify-between'>
                                                <p className='font-semibold text-gray-600'>@{item.username}</p>

                                                {authState.username === item.username && (<>
                                                    <div className='flex gap-4'>
                                                        <button onClick={() => handleDelete(item.id)} className='outline-1 outline-slate-200 p-1 px-2 bg-red-500 rounded-lg  hover:cursor-pointer'>Delete</button>
                                                        <button onClick={() => handleEdit(item.id)} className='outline-1 outline-slate-200 p-1 px-2 bg-red-500 rounded-lg  hover:cursor-pointer'>Edit</button>
                                                    </div> </>
                                                )}

                                            </div>
                                            <p>{item.commentText}</p>


                                        </div>
                                    )
                                })}
                            </div>

                        </div>

                    </div>
                </div>
            </>

            }

        </div>
    )
}

export default Post