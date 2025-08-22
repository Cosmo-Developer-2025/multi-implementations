'use client';

import { useRazorpay } from "react-razorpay"

export default function PayButton() {
    

    const {Razorpay} = useRazorpay();

    const RAZORPAY_KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID
    console.log("key_id: ",RAZORPAY_KEY_ID)
    
    const handlePayment = async () => {
        try {
            // Make the api call to backend
            const response = await fetch("http://localhost:3001/payment/create-order",{
                method: "POST",
                headers:{
                    'Content-Type':'application/json',
                },
                body: JSON.stringify({
                    amount: 5000
                }),
            });

            const response_body = await response.json();
            const order = response_body.order

            console.log('[handlePayment] Order: ', order)

            const options = {
                key: RAZORPAY_KEY_ID,
                amount: order.amount,
                currency: order.currency,
                name: 'CosmoSynergyCloudTechnologies Pvt Ltd',
                description: 'Enterprise Pack',
                order_id: order.id,
                // Verify the payment via handler
                handler: async (response) => {
                    console.log(`[handlePayment.options.handler] RazorpayResponse: ${JSON.stringify(response)}`)
                    try {
                        const verifyResponse = await fetch("http://localhost:3001/payment/verify-payment", {
                            method: "POST",
                            headers:{
                                'Content-Type':'application/json'
                            },
                            body: JSON.stringify({
                                order_creation_id: order.id,
                                razorpay_order_id: response.razorpay_order_id,
                                razorpay_payment_id: response.razorpay_payment_id,
                                razorpay_signature: response.razorpay_signature,
                            }),
                        });
                        const data = await verifyResponse.json()
                        console.log('[handlePayment.options.handler] responseData', data)
                        // Add onPaymentSuccessfull function here
                        if (verifyResponse.ok) alert('Payment successful!\n' + JSON.stringify(data));
                        else alert("Payment failed")
                    } catch (error) {
                        alert("[handlePayment.options.handler] error: " + error.message);
                    }
                },
                prefill: {
                    // Add customer details
                    name: "John Doe",
                    email: "john@example.com",
                    contact: "1234567890",
                },
                notes: {
                    address: "BHC Pvt Ltd"
                },
                theme:{
                    // enter any color according to the application theme
                    color: '#3399c',
                }
            };
            
            console.log('Order details at the time of instantianting: ', order)
            const rzpay = new Razorpay(options);
            console.log('Initializing and opening Razorpay')
            // open razorpay window, uses js.windows() api under the hood
            rzpay.open(options);
        } catch (error) {
            alert("[handlePayment] Error creating order: " + error.message);
        }
    };
    return <button style={{cursor:"pointer"}} onClick={handlePayment}> Pay with Razorpay </button>;
}
