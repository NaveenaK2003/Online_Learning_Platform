import React, { useState } from "react";
import {
  FaPhone,
  FaEnvelope,
  FaMapMarkerAlt,
  FaClock,
  FaFacebook,
  FaTwitter,
  FaInstagram,
  FaLinkedin,
} from "react-icons/fa";
import { toast } from "react-toastify";
import { submitContactMessage } from "../services/contactService";

const Contact = () => {
  const contactInfo = [
    {
      icon: <FaPhone className="text-2xl text-[#333A2F]" />,
      title: "Phone",
      details: "+91 7339390000",
      description: "Call us anytime",
    },
    {
      icon: <FaEnvelope className="text-2xl text-[#333A2F]" />,
      title: "Email",
      details: "learnsphere@kce.ac.in",
      description: "Send us a message",
    },
    {
      icon: <FaMapMarkerAlt className="text-2xl text-[#333A2F]" />,
      title: "Address",
      details: "C Block , Kce , Othakalmandapam",
      description: "Visit our office",
    },
    {
      icon: <FaClock className="text-2xl text-[#333A2F]" />,
      title: "Working Hours",
      details: "Mon - Fri: 9AM - 9PM",
      description: "We're here to help",
    },
  ];

  const socialLinks = [
    { icon: <FaFacebook />, href: "#", label: "Facebook" },
    { icon: <FaTwitter />, href: "#", label: "Twitter" },
    { icon: <FaInstagram />, href: "#", label: "Instagram" },
    { icon: <FaLinkedin />, href: "#", label: "LinkedIn" },
  ];

  const [formValues, setFormValues] = useState({
    firstName: "",
    lastName: "",
    email: "",
    subject: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  // Test toast functionality
  React.useEffect(() => {
    console.log("Toast import check:", toast);
    // Test if toast works
    //toast.info('Contact component loaded');
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setFormValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Log the current form state
    console.log("Form submission - current form values:", formValues);

    if (!formValues.email || !formValues.subject || !formValues.message) {
      toast.error("Please fill in email, subject, and message.");
      return;
    }

    setIsSubmitting(true);
    try {
      // Construct name from first and last name, handle empty cases
      const firstName = formValues.firstName.trim();
      const lastName = formValues.lastName.trim();
      const fullName =
        [firstName, lastName].filter(Boolean).join(" ") || "Anonymous";

      // The backend expects EXACTLY these field names based on the ContactMessage entity
      const payload = {
        firstName: formValues.firstName?.trim() || null,
        lastName: formValues.lastName?.trim() || null,
        email: formValues.email?.trim() || "",
        subject: formValues.subject?.trim() || "",
        message: formValues.message?.trim() || "",
      };

      console.log("Form values:", formValues);
      console.log("Constructed name:", fullName);
      console.log("Submitting contact form with payload:", payload);
      console.log(
        "Payload JSON stringified:",
        JSON.stringify(payload, null, 2)
      );

      const response = await submitContactMessage(payload);
      console.log("Contact form submitted successfully:", response);

      toast.success("Message sent successfully. We will get back to you soon.");
      setFormValues({
        firstName: "",
        lastName: "",
        email: "",
        subject: "",
        message: "",
      });
    } catch (error) {
      console.error("Error submitting contact form:", error);
      toast.error(error.message || "Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-16 bg-[#EBEDDF]">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-4xl font-bold text-[#333A2F] mb-4">
            Get In Touch
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Have questions? We'd love to hear from you. Send us a message and
            we'll respond as soon as possible.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact Information */}
          <div className="space-y-8">
            <div className="grid md:grid-cols-2 gap-6">
              {contactInfo.map((info, index) => (
                <div key={index} className="p-6 bg-white rounded-xl">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-[#EBEDDF] rounded-full flex items-center justify-center">
                      {info.icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#333A2F] mb-1">
                        {info.title}
                      </h3>
                      <p className="text-gray-700 font-medium mb-1">
                        {info.details}
                      </p>
                      <p className="text-sm text-gray-600">
                        {info.description}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Social Media Links */}
            <div className="bg-white rounded-xl p-6">
              <h3 className="text-xl font-bold text-[#333A2F] mb-4">
                Follow Us
              </h3>
              <div className="flex space-x-4">
                {socialLinks.map((social, index) => (
                  <a
                    key={index}
                    href={social.href}
                    className="w-12 h-12 bg-[#333A2F] text-white rounded-full flex items-center justify-center hover:bg-[#2a3028] transition-colors"
                    aria-label={social.label}
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Contact Form */}
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h3 className="text-2xl font-bold text-[#333A2F] mb-6">
              Send us a Message
            </h3>
            <form className="space-y-6" onSubmit={handleSubmit}>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label
                    htmlFor="firstName"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    First Name
                  </label>
                  <input
                    type="text"
                    id="firstName"
                    name="firstName"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] focus:border-transparent transition-colors"
                    placeholder="Enter your first name"
                    value={formValues.firstName}
                    onChange={handleChange}
                  />
                </div>
                <div>
                  <label
                    htmlFor="lastName"
                    className="block text-sm font-medium text-gray-700 mb-2"
                  >
                    Last Name
                  </label>
                  <input
                    type="text"
                    id="lastName"
                    name="lastName"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] focus:border-transparent transition-colors"
                    placeholder="Enter your last name"
                    value={formValues.lastName}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Email Address
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] focus:border-transparent transition-colors"
                  placeholder="Enter your email address"
                  required
                  value={formValues.email}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label
                  htmlFor="subject"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Subject
                </label>
                <input
                  type="text"
                  id="subject"
                  name="subject"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] focus:border-transparent transition-colors"
                  placeholder="What's this about?"
                  required
                  value={formValues.subject}
                  onChange={handleChange}
                />
              </div>

              <div>
                <label
                  htmlFor="message"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Message
                </label>
                <textarea
                  id="message"
                  name="message"
                  rows="5"
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#333A2F] focus:border-transparent transition-colors resize-none"
                  placeholder="Tell us more about your inquiry..."
                  required
                  value={formValues.message}
                  onChange={handleChange}
                ></textarea>
              </div>

              <button
                type="submit"
                className="w-full px-8 py-4 bg-[#333A2F] text-white rounded-lg font-bold text-lg hover:bg-[#2a3028] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                disabled={isSubmitting}
              >
                {isSubmitting ? "Sending..." : "Send Message"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Contact;
