"use client"

import { useTheme } from "next-themes"
import { Check, Laptop, Moon, Sun } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"

export default function SettingsPage() {
  const { theme, setTheme } = useTheme()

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

      <Card>
        <CardHeader>
          <CardTitle>Apariencia</CardTitle>
          <CardDescription>
            Personaliza la apariencia de la aplicación.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <h3 className="font-medium text-foreground">Tema</h3>
          <div className="grid grid-cols-3 gap-4">
            {themes.map((t) => (
              <div key={t.value}>
                <Button
                  variant="outline"
                  className={cn(
                    "w-full justify-start h-24",
                    theme === t.value && "border-2 border-primary"
                  )}
                  onClick={() => setTheme(t.value)}
                >
                  <div className="flex flex-col items-center gap-2">
                    <t.icon className="h-6 w-6" />
                    <span className="text-sm font-medium">{t.name}</span>
                  </div>
                  {theme === t.value && (
                    <Check className="h-5 w-5 absolute top-2 right-2 text-primary" />
                  )}
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
