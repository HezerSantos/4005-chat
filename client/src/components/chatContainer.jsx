import { useEffect } from "react"
import Message, { JoinMessage, LeaveMessage } from "./message"
import { useState } from "react"
import { useRef } from "react"

//Function to send message
const sendMessage = (currentUser, socket, value, setValue) => {
    socket.send(JSON.stringify({
        type: "CLIENT_MESSAGE",
        message: value,
        currentUser
    }))
    setValue("")
}

//Function to leave chat and update UI
const leaveChat = (socket, setMessageList, setConnectedClients, setIsLoading, setStart) => {
    socket.close(); 
    alert("You Left"); 
    setMessageList(null); 
    setConnectedClients(null);
    setIsLoading(true);
    setStart(false)
}

const ChatContainer = ({currentUser, messageList, setMessageList, setConnectedClients, setIsLoading, setStart}) => {
    const [ socket, setSocket ] = useState(null)
    const [ value, setValue ] = useState("")

    const chatContainerRef = useRef(null) //This is for the scroll to bottom
    useEffect(() => {
        const ws = new WebSocket("ws://localhost:8080")

        ws.onopen = () => {
            ws.send(
                JSON.stringify({
                    type: "CLIENT_JOIN",
                    currentUser
                })
            )
            setSocket(ws)
        }

        ws.onmessage = (e) => {
            const res = JSON.parse(e.data)
            switch (res.type) {
                case "CLIENT_JOIN":
                case "CLIENT_LEAVE":
                    setConnectedClients(res.connectedClients)
                    setMessageList(res.messageList)
                    break
                case "CLIENT_MESSAGE":
                    setMessageList(res.messageList)
                    break
            }
        }

        //Clean up function
        return () => {
            ws.close()
        }
    }, [])

    //Use effect to scroll to bottom when a new message comes in
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTo({
                top: chatContainerRef.current.scrollHeight,
                behavior: "smooth",
            });
        }
    }, [messageList]);

    return(
        <>
            <section className="chat-container">
                <div className="message-header">
                    <h1>Chat {`[${currentUser.firstName} ${currentUser.lastName}]`}</h1>
                    <button onClick={() => leaveChat(socket, setMessageList, setConnectedClients, setIsLoading, setStart)}>Leave</button>
                </div>
                <div className="message-container" ref={chatContainerRef}>
                    {messageList.map(({clientId, user, date, message, type}, index) =>
                        type === "client" ? (
                            <Message 
                                key={index} 
                                user={user} 
                                date={date} 
                                text={message} 
                                className={currentUser.clientId === clientId ? "user" : "group"}
                            />
                        ) : type === "leave" ? (
                            <LeaveMessage key={index} user={user} date={date}/>
                        ) : type === "join" ? (
                            <JoinMessage key={index} user={user} date={date}/>
                        ) : null
                    )}
                </div>
                <div className="input-container">
                    <input type="text" value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === "Enter"? sendMessage(currentUser, socket, value, setValue) : null}/>
                    <button onClick={() => sendMessage(currentUser, socket, value, setValue)}>Send</button>
                </div>
            </section>
        </>
    )
}

export default ChatContainer