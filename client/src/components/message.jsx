const Message = ({user, date, text, className}) => {
    return(
        <>
            <div className={`message ${className}`}>
                <p>{user} {date}</p>
                <div>
                    <p>{text}</p>
                </div>
            </div>
        </>
    )
}


export const JoinMessage = ({user, date}) => {
    return(
        <>
            <Message user={user} date={date} text={"Has Joined"} className={"global"}/>
        </>
    )
}

export const LeaveMessage = ({user, date}) => {
    return(
        <>
            <Message user={user} date={date} text={"Has Left"} className={"global"}/>
        </>
    )
}

export default Message