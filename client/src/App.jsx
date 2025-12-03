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
    const [ start, setStart ] = useState(false)

    const fetchData = async() => {
        try{
            const res = await axios.get("http://localhost:8080/user")
            setMessageList(res.data.messageList)
            setCurrentUser(res.data.currentUser)
            setConnectedClients(res.data.connectedClients)
            setIsLoading(false)
            console.log(res.data)
        } catch (e) {
            console.error(e)
        }
    }

    return(
        <>
            {!start && (
                <div className='start-message'>
                    <h1>Click to Join!</h1>
                    <button onClick={() => {fetchData(); setStart(true)}}>Join</button>
                </div>
            )}

            {!isLoading && (
                <main>
                    <SideBar connectedClients={connectedClients} />
                    <ChatContainer 
                        currentUser={currentUser} 
                        messageList={messageList} 
                        setMessageList={setMessageList} 
                        setConnectedClients={setConnectedClients}
                        setIsLoading={setIsLoading}
                        setStart={setStart}
                    />
                </main>
            )}
        </>
    )
}

export default App
