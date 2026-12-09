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
        if (!authState.status) {
            navigate('/login')
            return
        }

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
            }).then(() => {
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
    }, [id])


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
        <div className="post-page">
            {post && (
                <div className="post-layout">
                    <article className="article-panel">
                        <div className="article-byline">
                            <div>
                                <p className="eyebrow">A story by</p>
                                <p className="article-author">@{post.username}</p>
                            </div>
                            <span>{post.createdAt}</span>
                            {post.username === authState.username && (
                                <button className="text-button danger-text" onClick={() => handleDeletePost(post.id)} type="button">Delete story</button>
                            )}
                        </div>
                        <div className="article-content">
                            <h1>{post.title}</h1>
                            <div className="article-rule" />
                            <p className="article-text">{post.postText}</p>
                            {post.username === authState.username && (
                                <div className="article-actions">
                                    <button className="text-button" onClick={() => EditPost('title')} type="button">Edit title</button>
                                    <button className="text-button" onClick={() => EditPost('postText')} type="button">Edit story</button>
                                </div>
                            )}
                        </div>
                    </article>

                    <aside className="comments-panel">
                        <div className="comments-heading">
                            <p className="eyebrow">Join the conversation</p>
                            <h2>Responses <span>{comment?.length || 0}</span></h2>
                        </div>
                        <div className="comment-composer">
                            <textarea
                                aria-label="Write a comment"
                                value={newComment}
                                onChange={(event) => setnewComment(event.target.value)}
                                placeholder="Share a thoughtful response..."
                                rows="3"
                            />
                            <button className="button button-primary" onClick={handleSubmit} type="button">Add response <span aria-hidden="true">→</span></button>
                        </div>
                        <div className="comment-list">
                            {comment && comment.map((item, index) => (
                                <article className="comment-card" key={item.id || index}>
                                    <div className="comment-byline">
                                        <span>@{item.username}</span>
                                        {authState.username === item.username && (
                                            <div className="comment-actions">
                                                <button className="text-button" onClick={() => handleEdit(item.id)} type="button">Edit</button>
                                                <button className="text-button danger-text" onClick={() => handleDelete(item.id)} type="button">Delete</button>
                                            </div>
                                        )}
                                    </div>
                                    <p>{item.commentText}</p>
                                </article>
                            ))}
                            {!comment?.length && <p className="no-comments">No responses yet. Start the conversation.</p>}
                        </div>
                    </aside>
                </div>
            )}
        </div>
    )
}

export default Post