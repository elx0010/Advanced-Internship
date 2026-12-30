import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { auth, db } from '../firebase'
import { onAuthStateChanged } from 'firebase/auth'
import { doc, getDoc, collection, getDocs } from 'firebase/firestore'
import Modal from '../components/modal.jsx'
import Skeleton from '../components/Skeleton'
import '../styles/settings.css'

function Settings({ isAuthenticated, setShowModal, showModal, setIsSignUp, isSignUp }) {

    const [userEmail, setUserEmail] = useState('')
    const [subscriptionStatus, setSubscriptionStatus] = useState('Basic')
    const [subscriptionPlan, setSubscriptionPlan] = useState('')
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const userInfo = onAuthStateChanged(auth, async (user) => {
            if (user) {
                setUserEmail(user.email)
                
                try {
                    const subscriptionsRef = collection(db, 'customers', user.uid, 'subscriptions')
                    const subscriptionsSnap = await getDocs(subscriptionsRef)
                    
                    let status = 'Basic'
                    let plan = ''
                    
                    if (!subscriptionsSnap.empty) {
                        subscriptionsSnap.forEach((doc) => {
                            const subData = doc.data()
                            
                            if ((subData.status === 'active' || subData.status === 'trialing') && status === 'Basic') {
                                status = 'Premium'
                                if (subData.items && subData.items.length > 0) {
                                    const interval = subData.items[0].price?.recurring?.interval
                                    plan = interval === 'year' ? 'Premium Plus' : 'Premium'
                                }
                            }
                        })
                    }
                    
                    setSubscriptionStatus(status)
                    setSubscriptionPlan(plan)
                    setLoading(false)
                } catch (error) {
                    console.error('Error fetching subscription status:', error)
                    setSubscriptionStatus('Basic')
                    setLoading(false)
                }
            } else {
                setUserEmail('')
                setSubscriptionStatus('Basic')
                setShowModal(true)
                setLoading(false)
            }
        })
        return userInfo
    }, [isAuthenticated, setShowModal])

    if (loading) {
        return (
            <div className='settings__wrapper'>
                <h1 className="settings__title">Settings</h1>
                
                <div className="settings__plan--content">
                    <h3 className="settings__plan--title"><Skeleton width='200px' height='24px' /></h3>
                    <p className='settings__plan--status'><Skeleton width='120px' height='20px' /></p>
                </div>

                <div className="settings__email--content">
                    <h3 className="settings__email--title"><Skeleton width='100px' height='24px' /></h3>
                    <p className='settings__email--text'><Skeleton width='250px' height='20px' /></p>
                </div>
            </div>
        )
    }

    return (
        <div className='settings__wrapper'>
            <h1 className="settings__title">Settings</h1>
            
            <div className="settings__plan--content">
                <h3 className="settings__plan--title">Your Subscription plan</h3>
                <p className='settings__plan--status'>
                    {subscriptionStatus === 'Premium' ? subscriptionPlan : subscriptionStatus}
                </p>
                {subscriptionStatus === 'Basic' && <Link to='/choose-plan'><button className="settings__upgrade--btn">Upgrade to Premium</button></Link>}
            </div>

            <div className="settings__email--content">
                <h3 className="settings__email--title">Email</h3>
                <p className='settings__email--text'>{userEmail ? userEmail : 'Guest'}</p>
            </div>
            
            {showModal && <Modal isSignUp={isSignUp} setIsSignUp={setIsSignUp} onClose={() => setShowModal(false)} />}
        </div>
        
    )
}

export default Settings