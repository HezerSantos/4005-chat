import { useEffect, useState } from 'react'
import axios from 'axios'
import '../src/assets/styles/App.css'
import SideBar from './components/sideBar'
import ChatContainer from './components/chatContainer'



function App() {
    const [ messageList, setMessageList ] = useState(null) //This is for if there are already messages
    const [ currentUser, setCurrentUser ] = useState(null) //This is to track the current user
    const [ connectedClients, setConnectedClients ] = useState(null) //This is for if there are already clients
    const [ isLoading, setIsLoading ] = useState(true)
    const [ start, setStart ] = useState(false) //Lil boolean flag to trigger modal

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
            {/* Little modal to enter chat app and to notify on disconnect */}
            {!start && (
                <div className='start-message'>
                    <h1>Click to Join!</h1>
                    <button onClick={async() => {await fetchData(); setStart(true)}}>Join</button>
                </div>
            )}

            {/* Actual chat app */}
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
