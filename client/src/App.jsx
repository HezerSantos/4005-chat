import { useEffect, useState } from 'react'
import axios from 'axios'
import '../src/assets/styles/App.css'
import SideBar from './components/sideBar'
import ChatContainer from './components/chatContainer'



function App() {
    const [ messageList, setMessageList ] = useState(null)
    const [ currentUser, setCurrentUser ] = useState(null)
    const [ connectedClients, setConnectedClients ] = useState(null)
    const [ isLoading, setIsLoading ] = useState(true)
    useEffect(() => {
        const fetchData = async() => {
            try{
                const res = await axios.get("http://localhost:8080/user")
                setMessageList(res.data.messageList)
                setCurrentUser(res.data.currentUser)
                setConnectedClients(res.data.connectedClients)
                setIsLoading(false)
            } catch (e) {
                console.error(e)
            }
        }

        fetchData()
    }, [])

    return(
        <>
            {!isLoading && (
                <main>
                    <SideBar connectedClients={connectedClients} />
                    <ChatContainer currentUser={currentUser} messageList={messageList}/>
                </main>
            )}
        </>
    )
}

export default App
