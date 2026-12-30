import { addDoc, collection, onSnapshot } from "firebase/firestore";
import { auth, db } from "../firebase";
import React, { useState } from 'react'
import { MdHandshake } from 'react-icons/md'
import { RiFileTextFill, RiPlantFill } from 'react-icons/ri'
import { IoChevronDown } from 'react-icons/io5'
import cardImage from '../../assets/undrawCreditCard.svg'
import '../styles/sales.css'

const STRIPE_PRICES = {
  monthly: 'price_1UrsHEGkwhEvTY9Su4HEfXsu',
  yearly: 'price_1UsATPGkwhEvTY9SjSKFDKyM'
}

function Sales() {
  const [expandedFAQ, setExpandedFAQ] = useState(null)
  const [selectedPlan, setSelectedPlan] = useState('premium-yearly')
  const [loading, setLoading] = useState(false)

  const handleStartTrial = async () => {
    if (loading) return;
    if (!auth.currentUser) { 
      alert("Please sign in before starting checkout."); 
      return; 
    }
    
    setLoading(true);
    try {
      const priceId = selectedPlan === 'premium-yearly' ? STRIPE_PRICES.yearly : STRIPE_PRICES.monthly;
      
      const session = await addDoc(collection(db, "customers", auth.currentUser.uid, "checkout_sessions"), {
        price: priceId,
        success_url: `${window.location.origin}/settings`,
        cancel_url: `${window.location.origin}/cancel`,
        trial_days: 7
      });

      const unsubscribe = onSnapshot(session, (snapshot) => {
        const { error, url } = snapshot.data() || {};
        if (error) { 
          unsubscribe(); 
          setLoading(false); 
          alert(`Checkout error: ${error.message}`); 
        }
        if (url) { 
          unsubscribe(); 
          window.location.assign(url); 
        }
      }, (error) => { 
        setLoading(false); 
        alert(`Failed to process checkout: ${error.message}`); 
      });
    } catch (error) {
      setLoading(false);
      alert(`Failed to start checkout: ${error.message}`);
    }
  }
    
  const toggleFAQ = (index) => {
    setExpandedFAQ(expandedFAQ === index ? null : index)
  }

  const faqs = [
    {
      question: 'How does the free 7-day trial work?',
      answer: 'Begin your complimentary 7-day trial with a Summarist annual membership. You are under no obligation to continue your subscription, and you will only be billed when the trial period expires. With Premium access, you can learn at your own pace and as frequently as you desire, and you may terminate your subscription prior to the conclusion of the 7-day free trial.'
    },
    {
      question: 'Can I switch subscriptions from monthly to yearly, or yearly to monthly?',
      answer: 'While an annual plan is active, it is not feasible to switch to a monthly plan. However, once the current month ends, transitioning from a monthly plan to an annual plan is an option.'
    },
    {
      question: 'What\'s included in the Premium plan?',
      answer: 'Premium membership provides you with the ultimate Summarist experience, including unrestricted entry to many best-selling books high-quality audio, the ability to download titles for offline reading, and the option to send your reads to your Kindle.'
    },
    {
      question: 'Can I cancel during my trial or subscription?',
      answer: 'You will not be charged if you cancel your trial before its conclusion. While you will not have complete access to the entire Summarist library, you can still expand your knowledge with one curated book per day.'
    }
  ]

  return (
    <>
    <div className="sales__wrapper">
        <div className="sales__arch"></div>
      <div className="sales__header">
        <h1 className="sales__title">Get unlimited access to many amazing books to read</h1>
        <p className="sales__subtitle">Turn ordinary moments into amazing learning opportunities</p>
      </div>

      <div className="sales__illustration--wrapper">
        <img src={cardImage} alt="Verified" className="sales__illustration" />
      </div>

      <div className="sales__features">
        <div className="sales__feature">
          <div className="sales__feature--icon">
            <RiFileTextFill />
          </div>
          <div className="sales__feature--title">Key ideas in few min
            <span className="sales__feature--description"> with many books to read</span>
            </div>
        </div>

        <div className="sales__feature">
          <div className="sales__feature--icon">
            <RiPlantFill />
          </div>
          <div className="sales__feature--title">3 million
            <span className="sales__feature--description"> people growing with Summarist everyday</span>
            </div>
        </div>

        <div className="sales__feature">
          <div className="sales__feature--icon">
            <MdHandshake />
          </div>
          <div className="sales__feature--title">Precise recommendations
            <span className="sales__feature--description"> collections curated by experts</span>
            </div>
        </div>
      </div>

      <div className="sales__plan--section">
        <h2 className="sales__plan--title">Choose the plan that fits you</h2>
        
        <div className="sales__pricing--container">
          <div className="sales__pricing--wrapper">
            <div 
              className={`sales__pricing--card ${selectedPlan === 'premium-yearly' ? 'selected' : ''}`}
              onClick={() => setSelectedPlan('premium-yearly')}
            >
              <div className="sales__radio--input">
                <input 
                  type="radio" 
                  id="premium-yearly"
                  name="plan"
                  value="premium-yearly"
                  checked={selectedPlan === 'premium-yearly'}
                  onChange={() => setSelectedPlan('premium-yearly')}
                />
                <label htmlFor="premium-yearly"></label>
              </div>
              <div className="sales__plan--details">
                <h3 className="sales__plan--name">Premium Plus Yearly</h3>
                <div className="sales__price--wrapper">
                  <span className="sales__price--amount">$99.99</span>
                  <span className="sales__price--period">/year</span>
                </div>
                <p className="sales__plan--description">7-day free trial included</p>
              </div>
            </div>
          </div>

        <div className="sales__or--divider">
          <span>or</span>
        </div>

          <div className="sales__pricing--wrapper">
            <div 
              className={`sales__pricing--card ${selectedPlan === 'premium-monthly' ? 'selected' : ''}`}
              onClick={() => setSelectedPlan('premium-monthly')}
            >
              <div className="sales__radio--input">
                <input 
                  type="radio" 
                  id="premium-monthly"
                  name="plan"
                  value="premium-monthly"
                  checked={selectedPlan === 'premium-monthly'}
                  onChange={() => setSelectedPlan('premium-monthly')}
                />
                <label htmlFor="premium-monthly"></label>
              </div>
              <div className="sales__plan--details">
                <h3 className="sales__plan--name">Premium Monthly</h3>
                <div className="sales__price--wrapper">
                  <span className="sales__price--amount">$9.99</span>
                  <span className="sales__price--period">/month</span>
                </div>
                <p className="sales__plan--description">No trial included</p>
              </div>
            </div>
          </div>
        </div>

     

        {selectedPlan === 'premium-yearly' 
            ? 
            <>
                <button 
                  className="sales__cta--button" 
                  onClick={handleStartTrial}
                  disabled={loading}
                >
                  {loading ? 'Processing...' : 'Start your free 7-day trial'}
                </button> 
                <p className="sales__disclaimer">
                    Cancel your trial at any time before it ends, and you won't be charged.
                </p>
            </>
            :  
            <>
                <button 
                  className="sales__cta--button" 
                  onClick={handleStartTrial}
                  disabled={loading}
                >
                  {loading ? 'Processing...' : 'Start your first month'}
                </button>
                <p className="sales__disclaimer">
                    30-day money back guarantee, no questions asked.
                </p>
            </>
        }
      </div>

      <div className="sales__faq--section">
        <div className="sales__faq--container">
          {faqs.map((faq, index) => (
            <div key={index} className={`sales__faq--item ${expandedFAQ === index ? 'open' : ''}`}>
              <button 
                className="sales__faq--question"
                onClick={() => toggleFAQ(index)}
              >
                <span>{faq.question}</span>
                <IoChevronDown 
                  className={`sales__faq--icon ${expandedFAQ === index ? 'open' : ''}`}
                />
              </button>
              <div className="sales__faq--answer">
                {faq.answer}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>

    <footer className="sales__footer">
      <div className="sales__footer--content">
        <div className="sales__footer--column">
          <h4 className="sales__footer--title">Actions</h4>
          <ul className="sales__footer--links">
            <li><a href="#summarist-magazine">Summarist Magazine</a></li>
            <li><a href="#cancel-subscription">Cancel Subscription</a></li>
            <li><a href="#help">Help</a></li>
            <li><a href="#contact-us">Contact us</a></li>
          </ul>
        </div>

        <div className="sales__footer--column">
          <h4 className="sales__footer--title">Useful Links</h4>
          <ul className="sales__footer--links">
            <li><a href="#pricing">Pricing</a></li>
            <li><a href="#summarist-business">Summarist Business</a></li>
            <li><a href="#gift-cards">Gift Cards</a></li>
            <li><a href="#authors-publishers">Authors & Publishers</a></li>
          </ul>
        </div>

        <div className="sales__footer--column">
          <h4 className="sales__footer--title">Company</h4>
          <ul className="sales__footer--links">
            <li><a href="#about">About</a></li>
            <li><a href="#careers">Careers</a></li>
            <li><a href="#partners">Partners</a></li>
            <li><a href="#code-of-conduct">Code of Conduct</a></li>
          </ul>
        </div>

        <div className="sales__footer--column">
          <h4 className="sales__footer--title">Other</h4>
          <ul className="sales__footer--links">
            <li><a href="#sitemap">Sitemap</a></li>
            <li><a href="#legal-notice">Legal Notice</a></li>
            <li><a href="#terms-of-service">Terms of Service</a></li>
            <li><a href="#privacy-policies">Privacy Policies</a></li>
          </ul>
        </div>
      </div>

      <div className="sales__footer--copyright">
        Copyright © 2026 Summarist.
      </div>
    </footer>
    </>
  )
}

export default Sales