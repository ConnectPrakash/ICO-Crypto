import axios from "axios";
import React from "react";
import { useEffect } from "react";
import { useState } from "react";
import { useParams } from "react-router-dom";
import AdminSidebar from "./AdminSidebar";
import AdminHeader from "./AdminHeader";
import AdminLayout from "./AdminLayout/AdminLayout";

function KycDetails() {
   const [kyc,setKyc] = useState([]);
   const [showRejectReason, setShowRejectReason] = useState(false);
    const [rejectReason, setRejectReason] = useState("");
    const [loading,setLoading] = useState(false);


    const token = localStorage.getItem("adminToken");

   const {kycId} = useParams();

   useEffect(() =>{
    const fetchData = async() =>{
        const data = await axios.get("http://localhost:5000/api/kyc/kycDetails",{
            params:{
                kycId:kycId
            }
        });

        setKyc(data?.data);
    }

    fetchData();
   },[]);

   

  const statusStyle = {
    pending: "bg-yellow-50 text-yellow-700",
    approved: "bg-green-50 text-green-700",
    rejected: "bg-red-50 text-red-700",
  };

  const formatDate = (date) =>
    new Date(date).toLocaleDateString();

  const fileUrl = (path) =>
    `http://localhost:5000/${path?.replace(/\\/g, "/")}`;

  const handleApprove = async() =>{

   try {
       setLoading(true);
        console.log("kycId",kycId)
       await axios.put(
        `http://localhost:5000/api/kyc/UpdateKycStatus/${kycId}`,{
            status:"approved",
            rejectReason:"null"
        },{
            headers:{
                Authorization:`Bearer ${token}`
            }
        }
       );

       setKyc({...kyc, status:"approved"});
       setShowRejectReason(false);
       alert("Kyc Updated")

   } catch (error) {
     console.error(error);
     alert("Failed to approve KYC");
   }
   finally{
    setLoading(false);
   }

  }

  const handleReject = async() =>{
    if(!rejectReason.trim()){
        alert("Please enter rejection reason");
        return;
    }

    try {
        setLoading(true);
     
        await axios.put(
      `http://localhost:5000/api/kyc/UpdateKycStatus/${kycId}`,
      {
        status: "rejected",
        rejectionReason: rejectReason,
      },
      {
            headers:{
                Authorization:`Bearer ${token}`
            }
        }

    );

    
    setKyc({
      ...kyc,
      status: "rejected",
      remark: rejectReason,
    });

     setShowRejectReason(false);
    setRejectReason("");
    } catch (error) {
         console.error(error);
    alert("Failed to reject KYC");
    }
    finally {
    setLoading(false);
  }
  }

  return (

     <AdminLayout>
            <div className="max-w-6xl mx-auto  space-y-4">

      {/* Header */}
      <div className="bg-white rounded-sm shadow-sm px-6 py-4 flex justify-between items-center">
        <h2 className="text-xl font-semibold text-gray-800">
          KYC Verification Details
        </h2>
        <span
          className={`px-4 py-1.5 text-xs font-semibold rounded-full ${statusStyle[kyc.status]}`}
        >
          {kyc?.status?.toUpperCase()}
        </span>
      </div>

      {/* Personal Information */}
      <div className="bg-white rounded-sm shadow-sm p-6">
        <h3 className="text-sm font-semibold text-gray-700 uppercase mb-4">
          Personal Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Info label="First Name" value={kyc.firstName} />
          <Info label="Last Name" value={kyc.lastName} />
          <Info label="Date of Birth" value={formatDate(kyc.dateOfBirth)} />
          <Info label="Nationality" value={kyc.nationality} />
          <Info label="Address" value={kyc.address} />
        </div>
      </div>

      {/* Document Information */}
      <div className="bg-white rounded-sm shadow-sm p-6">
        <h3 className="text-sm font-semibold text-gray-700 uppercase mb-4">
          Document Information
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Info label="Document Type" value={kyc.documentType} />
          <Info label="Document Number" value={kyc.documentNumber} />
          <Info label="Supporting Doc Type" value={kyc.supportingDocType} />
        </div>
      </div>

      {/* Uploaded Documents */}
      <div className="bg-white rounded-sm shadow-sm p-6">
        <h3 className="text-sm font-semibold text-gray-700 uppercase mb-4">
          Uploaded Documents
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <DocCard label="Document Front" url={fileUrl(kyc.documentFront)} />
          <DocCard label="Selfie" url={fileUrl(kyc.selfie)} />
          <DocCard
            label="Supporting Document"
            url={fileUrl(kyc.supportingDoc)}
          />
        </div>
      </div>

      {/* Submission Info */}
      <div className="bg-white rounded-sm shadow-sm p-6">
        <h3 className="text-sm font-semibold text-gray-700 uppercase mb-4">
          Submission Details
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Info label="Submitted At" value={formatDate(kyc.submittedAt)} />
          <Info label="Last Updated" value={formatDate(kyc.updatedAt)} />
        </div>
      </div>

      {/* add accept and reject button  */}
      <div className="flex gap-4">
         <button
         disabled={loading}
         className="px-6 py-2 rounded-sm text-sm font-semibold text-white bg-green-600 hover:bg-green-700 transition disabled:opacity-50" onClick={handleApprove}>
            Approve
         </button>  
         <button
         
         disabled={loading}
         className="px-6 py-2 rounded-sm text-sm font-semibold text-white bg-red-600 hover:bg-red-700 transition disabled:opacity-50" onClick={() => setShowRejectReason(true)}>
            Reject
         </button>

       
      </div>
        {
            showRejectReason && (
                <div className="mt-4">
                   <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">
                     Reject Reason
                   </label>
                   <textarea 
                   rows={3}
                   value={rejectReason}
                   onChange={(e) =>setRejectReason(e.target.value)}
                   placeholder="Enter reason for rejection"
                   className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"/>

                   <div className="flex gap-3 mt-3">
                      <button 
                      disabled={loading}
                      className="px-5 py-2 rounded-lg text-sm font-semibold text-white bg-red-600 hover:bg-red-700 disabled:opacity-50" onClick={handleReject}>
                        Confirm Reject
                      </button>
                      <button 
                      className="px-5 py-2 rounded-lg text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200" onClick={() =>{
                        setShowRejectReason(false);
                        setRejectReason("");
                      }}>
                        Cancel
                      </button>
                    </div>
                </div>
            )
         }
    </div>
     </AdminLayout>
  
       
  );
}

/* ---------- Small UI Components ---------- */

const Info = ({ label, value }) => (
  <div>
    <p className="text-xs text-gray-500 uppercase mb-1">
      {label}
    </p>
    <p className="text-sm font-medium text-gray-800 break-words">
      {value}
    </p>
  </div>
);

const DocCard = ({ label, url }) => (
  <div className="flex justify-between items-center bg-gray-50 rounded-lg px-4 py-3">
    <span className="text-sm font-medium text-gray-700">
      {label}
    </span>
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="text-xs font-semibold text-blue-600 hover:underline"
    >
      View
    </a>
  </div>
);

export default KycDetails;
