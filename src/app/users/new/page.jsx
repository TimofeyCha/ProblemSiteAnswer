'use client';

import { useLogin } from "@/hooks/useLogin";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";

export default function NewUser() {
    const router = useRouter();
    const { login } = useLogin();

    const [firstname, setFirstname] = useState('');
    const [lastname, setLastname] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    const validateForm = () => {
        const newErrors = {};

        if (!firstname.trim()) {
            newErrors.firstname = 'Укажите имя';
        } else if (firstname.trim().length < 2) {
            newErrors.firstname = 'Имя должно содержать не менее 2 символов';
        }

        if (!lastname.trim()) {
            newErrors.lastname = 'Укажите фамилию';
        } else if (lastname.trim().length < 2) {
            newErrors.lastname = 'Фамилия должна содержать не менее 2 символов';
        }

        if (!email.trim()) {
            newErrors.email = 'Укажите адрес электронной почты';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            newErrors.email = 'Некорректный адрес электронной почты';
        }

        if (!password) {
            newErrors.password = 'Укажите пароль';
        } else if (password.length < 8) {
            newErrors.password = 'Пароль должен содержать не менее 8 символов';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (!validateForm()) {
            return;
        }

        setIsSubmitting(true);

        try {
            const response = await fetch('/api/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ firstname, lastname, email, password }),
                credentials: 'same-origin',
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                if (response.status === 409) {
                    toast.error('Этот адрес уже зарегистрирован');
                } else {
                    toast.error(errorData.message || 'Не удалось создать аккаунт');
                }
                return;
            }

            await login(email, password);
            toast.success('Аккаунт создан! Добро пожаловать.');
            router.push('/');
        } catch (error) {
            toast.error(error.message || 'Произошла ошибка при регистрации');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="max-w-md mx-auto p-6">
            <Card>
                <CardHeader>
                    <CardTitle className="text-3xl">{"Создать аккаунт"}</CardTitle>
                </CardHeader>
                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="firstname">{"Имя"}</Label>
                            <Input
                                type="text"
                                id="firstname"
                                value={firstname}
                                onChange={e => setFirstname(e.target.value)}
                                className={errors.firstname ? 'border-red-500' : ''}
                                placeholder="Ваше имя"
                            />
                            {errors.firstname && <p className="text-red-500 text-sm">{errors.firstname}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="lastname">{"Фамилия"}</Label>
                            <Input
                                type="text"
                                id="lastname"
                                value={lastname}
                                onChange={e => setLastname(e.target.value)}
                                className={errors.lastname ? 'border-red-500' : ''}
                                placeholder="Ваша фамилия"
                            />
                            {errors.lastname && <p className="text-red-500 text-sm">{errors.lastname}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="email">{"Email"}</Label>
                            <Input
                                type="email"
                                id="email"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                className={errors.email ? 'border-red-500' : ''}
                                placeholder="you@example.com"
                            />
                            {errors.email && <p className="text-red-500 text-sm">{errors.email}</p>}
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="password">{"Пароль"}</Label>
                            <Input
                                type="password"
                                id="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className={errors.password ? 'border-red-500' : ''}
                                placeholder="Минимум 8 символов"
                            />
                            {errors.password && <p className="text-red-500 text-sm">{errors.password}</p>}
                        </div>

                        <Button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full"
                        >
                            {isSubmitting ? "Создание аккаунта..." : "Создать аккаунт"}
                        </Button>
                    </form>
                </CardContent>
            </Card>
        </div>
    );
}
