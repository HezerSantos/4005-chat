const ConnectedClientProfile = ({firstName, lastName, imageUrl}) => {
    return(
        <>
            <div className="connected-profile">
                <div>
                    <img src={imageUrl} alt="" />
                </div>
                <div>
                    <p>{`${firstName} ${lastName}`}</p>
                    <h2>Online</h2>
                </div>
            </div>
        </>
    )
}

export default ConnectedClientProfile