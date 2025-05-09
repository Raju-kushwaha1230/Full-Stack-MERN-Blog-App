import React, {useState} from 'react'
import axios from 'axios'
import  {useNavigate} from 'react-router-dom'
const ChangePassword = () => {
    const [OldPassword, setOldPassword] = useState('')
    const [NewPassword, setNewPassword] = useState('')
 const navigate= useNavigate()
    const updatePassword = () =>{
        axios.put("http://localhost:3001/auth/changepassword",{OldPassword: OldPassword, NewPassword: NewPassword},{
            headers:{
                accessToken : localStorage.getItem("accessToken")
            }
        }).then((response)=>{
            if(response.data.error){
                alert(response.data.error)
                setOldPassword('')
                navigate('/changepassword')
            }
            else{
                // alert(response.data)
                navigate('/')
            }
        })
    }

    return (
        <>
            <div className='min-h-screen bg-green-400 '>
                <div className='  pt-20  flex flex-col items-center p-3 relative top-0 left-0 w-full bg-amber-300  z-2  rounded-b-full         '>
                    <h2 className='text-3xl font-semibold p-2'>Change password !!!</h2>

                </div>
                <div className=' bg-green-400 pt-30 flex flex-col items-center '>


                    <input type="text" value={OldPassword} onChange={(e)=>setOldPassword(e.target.value)} className='p-2 outline-1 rounded-lg w-[40%] m-2 focus:outline-2 focus:outline-white' placeholder='Old Password...' />
                    <input type="text" value={NewPassword} onChange={(e)=>setNewPassword(e.target.value)} className='p-2 outline-1 rounded-lg w-[40%] m-2  focus:outline-2 focus:outline-white' placeholder='New Password' />
                    <button onClick={()=> {updatePassword() }} className='outline-1 p-2 rounded-lg px-3 focus:outline-2 m-2 hover:cursor-pointer  focus-within:outline-white'>Submit</button>
                </div>
            </div>
        </>
    )
}

export default ChangePassword