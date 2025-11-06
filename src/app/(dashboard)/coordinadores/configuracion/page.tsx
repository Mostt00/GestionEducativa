
"use client"

import { useState } from "react"
import { useTheme } from "next-themes"
import { Check, Laptop, Moon, Sun, Mail, Phone, User, Save } from "lucide-react"

import { cn } from "@/lib/utils"
import type { User as UserType } from "@/lib/types"
import { users } from "@/lib/data" // Import users to get a default for now
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { PlaceHolderImages } from "@/lib/placeholder-images"

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()
  // This is a temporary fix. In a real app, you'd get the user from a context or auth hook.
  const user = users.find(u => u.role === 'coordinator') as UserType;
  const initialAvatar = PlaceHolderImages.find((img) => img.id === user.avatarId);
  
  const [avatarPreview, setAvatarPreview] = useState<string | undefined>(initialAvatar?.imageUrl);

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const themes = [
    { name: "Claro", value: "light", icon: Sun },
    { name: "Oscuro", value: "dark", icon: Moon },
    { name: "Sistema", value: "system", icon: Laptop },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-headline text-2xl font-bold tracking-tight text-foreground">
          Configuración
        </h1>
        <p className="text-muted-foreground">
          Gestiona la configuración de tu cuenta y de la aplicación.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
            <Card>
                <CardHeader>
                <CardTitle>Perfil Público</CardTitle>
                <CardDescription>
                    Esta es la información que se mostrará a otros usuarios.
                </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="flex items-center gap-6">
                        <Avatar className="h-20 w-20">
                            <AvatarImage src={avatarPreview} alt={user.name} className="object-cover" />
                            <AvatarFallback>{user.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <Label htmlFor="picture-upload" className="cursor-pointer inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2">
                              Cambiar Foto
                          </Label>
                          <Input id="picture-upload" type="file" accept="image/*" className="hidden" onChange={handleImageChange} />
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                            <Label htmlFor="name">Nombre</Label>
                            <Input id="name" defaultValue={user.name} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <Input id="email" type="email" defaultValue={user.email} disabled />
                        </div>
                         <div className="space-y-2">
                            <Label htmlFor="phone">Número de Teléfono</Label>
                            <Input id="phone" type="tel" defaultValue={user.phone} placeholder="+57 300 123 4567" />
                        </div>
                    </div>

                </CardContent>
                <CardFooter>
                    <Button disabled className="ml-auto">
                        <Save className="mr-2 h-4 w-4" />
                        Guardar Cambios
                    </Button>
                </CardFooter>
            </Card>
        </div>
        
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>Apariencia</CardTitle>
              <CardDescription>
                Personaliza la apariencia de la aplicación.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <h3 className="font-medium text-foreground">Tema</h3>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-1 md:grid-cols-3">
                {themes.map((t) => (
                  <div key={t.value}>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start h-20 flex-col gap-2",
                        theme === t.value && "border-2 border-primary"
                      )}
                      onClick={() => setTheme(t.value)}
                    >
                        <t.icon className="h-5 w-5" />
                        <span className="text-xs font-medium">{t.name}</span>
                      {theme === t.value && (
                        <Check className="h-4 w-4 absolute top-2 right-2 text-primary" />
                      )}
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
