import { useEffect } from "react"
import ConnectedClientProfile from "./connectedClientProfile"

const SideBar = ({connectedClients}) => {
    return(
        <>
            <aside>
                <h1>Connected Clients</h1>
                {connectedClients.map( ({ clientId, firstName, lastName, picture }) => {
                    return (
                        <ConnectedClientProfile 
                            key={clientId}
                            firstName={firstName}
                            lastName={lastName}
                            imageUrl={picture}
                        />
                    )
                })}
            </aside>
        </>
    )
}

export default SideBar