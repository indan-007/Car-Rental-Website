import React, { useState } from 'react';
import toast from 'react-hot-toast';

const AddDriver = () => {
  const [driver, setDriver] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: '',
    state: '',
    address: '',
    licenseNumber: '',
    experience: '',
    vehicleType: '',
    verificationStatus: 'Pending',
    availability: 'Offline',
  });

  const [documents, setDocuments] = useState({
    profileImage: null,
    license: null,
    insurance: null,
    registration: null,
  });

  const handleInputChange = (e) => {
    setDriver({ ...driver, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setDocuments({ ...documents, [e.target.name]: e.target.files[0] });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    toast.success(`Driver ${driver.firstName} has been added and a welcome email sent.`);
    // Reset form
    setDriver({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      city: '',
      state: '',
      address: '',
      licenseNumber: '',
      experience: '',
      vehicleType: '',
      verificationStatus: 'Pending',
      availability: 'Offline',
    });
    setDocuments({
      profileImage: null,
      license: null,
      insurance: null,
      registration: null,
    });
  };

  const DocumentUploadField = ({ name, label, file }) => (
    <div className="border p-3 rounded-md flex justify-between items-center">
      <div>
        <p className="font-medium">{label}</p>
        {file ? (
          <p className="text-sm text-green-600">{file.name}</p>
        ) : (
          <p className="text-sm text-gray-500">Not uploaded</p>
        )}
      </div>
      <label
        htmlFor={name}
        className="cursor-pointer bg-gray-100 text-gray-700 px-3 py-1 rounded-md text-sm hover:bg-gray-200"
      >
        Upload
      </label>
      <input type="file" id={name} name={name} onChange={handleFileChange} className="hidden" />
    </div>
  );

  return (
    <div className="p-6 md:p-10 w-full">
      <h1 className="text-3xl font-bold mb-2">Add New Driver</h1>
      <p className="text-gray-500 mb-8">
        Onboard new personnel by collecting their information and documents.
      </p>

      <form onSubmit={handleSubmit} className="max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Left Column: Details */}
        <div className="space-y-6">
          {/* Personal Details */}
          <h2 className="text-xl font-semibold border-b pb-2">Personal Details</h2>
          <div>
            <label className="text-sm font-medium">Profile Picture</label>
            <input
              type="file"
              name="profileImage"
              onChange={handleFileChange}
              className="w-full mt-1 p-2 border rounded-md"
              accept="image/*"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">First Name</label>
              <input
                type="text"
                name="firstName"
                value={driver.firstName}
                onChange={handleInputChange}
                className="w-full mt-1 p-2 border rounded-md"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium">Last Name</label>
              <input
                type="text"
                name="lastName"
                value={driver.lastName}
                onChange={handleInputChange}
                className="w-full mt-1 p-2 border rounded-md"
                required
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Email</label>
            <input
              type="email"
              name="email"
              value={driver.email}
              onChange={handleInputChange}
              className="w-full mt-1 p-2 border rounded-md"
              required
            />
          </div>
          <div>
            <label className="text-sm font-medium">Phone Number</label>
            <input
              type="tel"
              name="phone"
              value={driver.phone}
              onChange={handleInputChange}
              className="w-full mt-1 p-2 border rounded-md"
              required
            />
          </div>

          {/* Address Details */}
          <h2 className="text-xl font-semibold border-b pb-2 mt-6">Address Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">City</label>
              <input
                type="text"
                name="city"
                value={driver.city}
                onChange={handleInputChange}
                className="w-full mt-1 p-2 border rounded-md"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium">State</label>
              <input
                type="text"
                name="state"
                value={driver.state}
                onChange={handleInputChange}
                className="w-full mt-1 p-2 border rounded-md"
                required
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Address</label>
            <textarea
              name="address"
              value={driver.address}
              onChange={handleInputChange}
              className="w-full mt-1 p-2 border rounded-md"
              rows="2"
              required
            />
          </div>

          {/* Driving Information */}
          <h2 className="text-xl font-semibold border-b pb-2 mt-6">Driving Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">License Number</label>
              <input
                type="text"
                name="licenseNumber"
                value={driver.licenseNumber}
                onChange={handleInputChange}
                className="w-full mt-1 p-2 border rounded-md"
                required
              />
            </div>
            <div>
              <label className="text-sm font-medium">Years of Experience</label>
              <input
                type="number"
                name="experience"
                value={driver.experience}
                onChange={handleInputChange}
                className="w-full mt-1 p-2 border rounded-md"
                min="0"
                required
              />
            </div>
          </div>
          <div>
            <label className="text-sm font-medium">Preferred Vehicle Type</label>
            <select
              name="vehicleType"
              value={driver.vehicleType}
              onChange={handleInputChange}
              className="w-full mt-1 p-2 border rounded-md"
              required
            >
              <option value="">Select vehicle type</option>
              <option value="Sedan">Sedan</option>
              <option value="SUV">SUV</option>
              <option value="Hatchback">Hatchback</option>
              <option value="Luxury">Luxury</option>
            </select>
          </div>

          {/* Verification & Status */}
          <h2 className="text-xl font-semibold border-b pb-2 mt-6">Verification & Status</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Verification Status</label>
              <select
                name="verificationStatus"
                value={driver.verificationStatus}
                onChange={handleInputChange}
                className="w-full mt-1 p-2 border rounded-md"
              >
                <option value="Pending">Pending</option>
                <option value="Verified">Verified</option>
                <option value="Rejected">Rejected</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Availability</label>
              <select
                name="availability"
                value={driver.availability}
                onChange={handleInputChange}
                className="w-full mt-1 p-2 border rounded-md"
              >
                <option value="Offline">Offline</option>
                <option value="Online">Online</option>
                <option value="On Trip">On Trip</option>
              </select>
            </div>
          </div>
        </div>

        {/* Right Column: Documents */}
        <div className="space-y-6">
          <h2 className="text-xl font-semibold border-b pb-2">Document Management</h2>
          <div className="space-y-4">
            <DocumentUploadField name="license" label="Driver's License" file={documents.license} />
            <DocumentUploadField name="insurance" label="Vehicle Insurance" file={documents.insurance} />
            <DocumentUploadField name="registration" label="Vehicle Registration (RC)" file={documents.registration} />
          </div>

          <button
            type="submit"
            className="w-full bg-primary text-white font-bold py-3 rounded-md hover:bg-primary-dull transition mt-6"
          >
            Add Driver & Send Invite
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddDriver;
