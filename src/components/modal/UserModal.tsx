"use client";

import * as React from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import axios from "axios";
import { User } from "@/lib/types/usersType";

interface UserModalProps {
    onSubmit: (user: User) => void;
}

export function UserModal({ onSubmit }: UserModalProps) {
    const [formData, setFormData] = React.useState({
        firstName: "",
        lastName: "",
        phone: "",
        email: "",
        username: "",
    });
    const [validationStatus, setValidationStatus] = React.useState<string | null>(null);
    const [validationError, setValidationError] = React.useState<string | null>(null);
    const [isOpen, setIsOpen] = React.useState(false);
    const [isValidating, setIsValidating] = React.useState(false);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        // Format phone number: Remove non-digits and ensure + prefix for international format
        const formattedValue = name === "phone" ? value.replace(/[^\d+]/g, "") : value;
        setFormData((prev) => ({ ...prev, [name]: formattedValue }));

        // Clear validation messages when user types
        setValidationStatus(null);
        setValidationError(null);
    };

    const validateInput = async (): Promise<boolean> => {
        const { email, phone, firstName, lastName, username } = formData;

        // Reset validation states
        setValidationStatus(null);
        setValidationError(null);
        setIsValidating(true);

        try {
            // Basic required field validation
            if (!firstName.trim()) {
                setValidationError("First name is required");
                return false;
            }

            if (!lastName.trim()) {
                setValidationError("Last name is required");
                return false;
            }

            if (!username.trim()) {
                setValidationError("Username is required");
                return false;
            }

            // Must have either email or phone
            if (!email.trim() && !phone.trim()) {
                setValidationError("Please provide either an email or phone number");
                return false;
            }

            // Validate email if provided
            if (email.trim()) {
                try {
                    const emailResponse = await axios.get(
                        `https://emailreputation.abstractapi.com/v1/?api_key=${process.env.NEXT_PUBLIC_EMAIL_API_KEY}&email=${encodeURIComponent(email.trim())}`
                    );

                    const deliverability = emailResponse.data?.email_deliverability;
                    if (!deliverability?.is_format_valid || !deliverability?.is_smtp_valid) {
                        setValidationError("Invalid email format or undeliverable email address");
                        return false;
                    }

                    setValidationStatus("✓ Valid email address");
                } catch (emailError) {
                    // If API fails, fall back to basic email validation
                    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                    if (!emailRegex.test(email.trim())) {
                        setValidationError("Invalid email format");
                        return false;
                    }
                    setValidationStatus("✓ Email format valid (API validation unavailable)");
                }
            }

            // Validate phone if provided
            if (phone.trim()) {
                try {
                    const phoneResponse = await axios.get(
                        `https://phonevalidation.abstractapi.com/v1/?api_key=${process.env.NEXT_PUBLIC_PHONE_API_KEY}&phone=${encodeURIComponent(phone.trim())}&country=ID`
                    );

                    if (!phoneResponse.data?.valid) {
                        const errorMessage = phoneResponse.data?.error?.message || "Invalid phone number";
                        setValidationError(errorMessage);
                        return false;
                    }

                    const internationalFormat = phoneResponse.data?.format?.international;
                    setValidationStatus(`✓ Valid phone number ${internationalFormat ? `(${internationalFormat})` : ''}`);
                } catch (phoneError) {
                    // If API fails, fall back to basic phone validation
                    const phoneRegex = /^\+?[\d\s-()]{8,}$/;
                    if (!phoneRegex.test(phone.trim())) {
                        setValidationError("Invalid phone number format");
                        return false;
                    }
                    setValidationStatus("✓ Phone format valid (API validation unavailable)");
                }
            }

            return true;

        } catch (error) {
            console.error('Validation error:', error);
            setValidationError("Validation failed. Please check your input and try again.");
            return false;
        } finally {
            setIsValidating(false);
        }
    };

    const resetForm = () => {
        setFormData({
            firstName: "",
            lastName: "",
            phone: "",
            email: "",
            username: ""
        });
        setValidationStatus(null);
        setValidationError(null);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const isValid = await validateInput();
        if (!isValid) {
            return;
        }

        // Create new user object matching the User type
        const newUser: User = {
            id: Date.now(), // Temporary unique ID
            firstName: formData.firstName.trim(),
            lastName: formData.lastName.trim(),
            email: formData.email.trim(),
            phone: formData.phone.trim(),
            username: formData.username.trim(),
            maidenName: "",
            age: 25, // Default age
            gender: "other",
            password: "",
            birthDate: new Date().toISOString().split('T')[0],
            image: "https://dummyjson.com/icon/default/128",
            bloodGroup: "",
            height: 0,
            weight: 0,
            eyeColor: "",
            hair: { color: "", type: "" },
            ip: "",
            address: {
                address: "",
                city: "",
                state: "",
                stateCode: "",
                postalCode: "",
                coordinates: { lat: 0, lng: 0 },
                country: "Indonesia",
            },
            macAddress: "",
            university: "",
            bank: {
                cardExpire: "",
                cardNumber: "",
                cardType: "",
                currency: "IDR",
                iban: "",
            },
            company: {
                department: "",
                name: "",
                title: "",
                address: {
                    address: "",
                    city: "",
                    state: "",
                    stateCode: "",
                    postalCode: "",
                    coordinates: { lat: 0, lng: 0 },
                    country: "Indonesia",
                },
            },
            ein: "",
            ssn: "",
            userAgent: "",
            crypto: {
                coin: "",
                wallet: "",
                network: "",
            },
            role: "user",
            isNew: true
        };

        // Call the onSubmit prop (which should be the addUser function)
        onSubmit(newUser);

        // Reset form and close modal
        resetForm();
        setIsOpen(false);
    };

    const handleCancel = () => {
        resetForm();
        setIsOpen(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline">Create user</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Create user</DialogTitle>
                    <DialogDescription>
                        Create a new user by filling out the form below. Either email or phone is required.
                    </DialogDescription>
                </DialogHeader>
                <form onSubmit={handleSubmit}>
                    <div className="grid gap-4">
                        <div className="grid gap-3">
                            <Label htmlFor="firstName">First Name *</Label>
                            <Input
                                id="firstName"
                                name="firstName"
                                value={formData.firstName}
                                onChange={handleInputChange}
                                placeholder="John"
                                required
                            />
                        </div>
                        <div className="grid gap-3">
                            <Label htmlFor="lastName">Last Name *</Label>
                            <Input
                                id="lastName"
                                name="lastName"
                                value={formData.lastName}
                                onChange={handleInputChange}
                                placeholder="Doe"
                                required
                            />
                        </div>
                        <div className="grid gap-3">
                            <Label htmlFor="username">Username *</Label>
                            <Input
                                id="username"
                                name="username"
                                value={formData.username}
                                onChange={handleInputChange}
                                placeholder="johndoe"
                                required
                            />
                        </div>
                        <div className="grid gap-3">
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                value={formData.email}
                                onChange={handleInputChange}
                                placeholder="john.doe@example.com"
                            />
                        </div>
                        <div className="grid gap-3">
                            <Label htmlFor="phone">Phone</Label>
                            <Input
                                id="phone"
                                name="phone"
                                value={formData.phone}
                                onChange={handleInputChange}
                                placeholder="+6281234567890"
                            />
                        </div>

                        {/* Validation Messages */}
                        {isValidating && (
                            <div className="flex items-center text-blue-600">
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
                                Validating...
                            </div>
                        )}
                        {validationStatus && !isValidating && (
                            <div className="text-green-600 font-medium">{validationStatus}</div>
                        )}
                        {validationError && !isValidating && (
                            <div className="text-red-600 font-medium">{validationError}</div>
                        )}

                        <div className="text-sm text-gray-500">
                            * Required fields. Either email or phone must be provided.
                        </div>
                    </div>
                    <DialogFooter className="mt-6">
                        <Button type="button" variant="outline" onClick={handleCancel}>
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            disabled={isValidating}
                            className="disabled:opacity-50"
                        >
                            {isValidating ? 'Validating...' : 'Create User'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}