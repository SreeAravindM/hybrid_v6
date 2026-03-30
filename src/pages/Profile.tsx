import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { User, Mail, MapPin, Building2, Shield, Phone, Lock, Eye, EyeOff, Pencil, Camera } from "lucide-react";
import { useState } from "react";

export default function Profile() {
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  // General Information state
  const [editGeneral, setEditGeneral] = useState(false);
  const [general, setGeneral] = useState({ name: "Sree", email: "sree@amadisglobal.com", location: "American Samoa" });
  const [generalDraft, setGeneralDraft] = useState(general);

  // Contact Information state
  const [editContact, setEditContact] = useState(false);
  const [contact, setContact] = useState({ name: "Sree", email: "sree@amadisglobal.com", phone: "06778889990" });
  const [contactDraft, setContactDraft] = useState(contact);

  return (
    <div className="space-y-6">
      {/* Profile Header Banner */}
      <Card className="border-cloud-border overflow-hidden">
        <div className="h-28 bg-gradient-to-r from-blue-300/70 via-blue-200/50 to-blue-100/30 relative" />
        <CardContent className="relative px-6 pb-6 pt-0">
          <div className="flex flex-col sm:flex-row items-start sm:items-end gap-4 -mt-12">
            <div className="relative group">
              <Avatar className="h-24 w-24 border-4 border-card shadow-xl ring-2 ring-blue-200">
                <AvatarFallback className="bg-blue-500 text-white text-3xl font-bold">
                  S
                </AvatarFallback>
              </Avatar>
              <button className="absolute bottom-1 right-1 h-7 w-7 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-md opacity-0 group-hover:opacity-100 transition-opacity">
                <Camera className="h-3.5 w-3.5" />
              </button>
            </div>
            <div className="flex-1 pt-2 sm:pt-0 sm:pb-1">
              <h2 className="text-xl font-semibold text-foreground">{general.name}</h2>
              <p className="text-sm text-muted-foreground truncate max-w-xs">{general.email}</p>
            </div>
            <div className="flex items-center gap-3 sm:pb-1">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/30 text-xs font-medium text-success border border-success/20">
                <span className="h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
                Active
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-secondary text-xs font-medium text-primary">
                <Shield className="h-3 w-3" />
                Administrator
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabbed Content */}
      <Tabs defaultValue="personal" className="w-full">
        <TabsList className="w-full justify-start h-11 px-1.5">
          <TabsTrigger value="personal" className="gap-2 px-4">
            <User className="h-3.5 w-3.5" />
            Personal Info
          </TabsTrigger>
          <TabsTrigger value="organization" className="gap-2 px-4">
            <Building2 className="h-3.5 w-3.5" />
            Organization
          </TabsTrigger>
          <TabsTrigger value="security" className="gap-2 px-4">
            <Shield className="h-3.5 w-3.5" />
            Security
          </TabsTrigger>
        </TabsList>

        {/* Personal Info Tab */}
        <TabsContent value="personal">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {/* General Information */}
            <Card className="border-cloud-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-sm font-semibold text-foreground">General Information</h3>
                  {editGeneral ? (
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground" onClick={() => { setGeneralDraft(general); setEditGeneral(false); }}>Cancel</Button>
                      <Button size="sm" className="h-8 text-xs" onClick={() => { setGeneral(generalDraft); setEditGeneral(false); }}>Save</Button>
                    </div>
                  ) : (
                    <Button variant="ghost" size="sm" className="text-primary h-8 gap-1.5 text-xs" onClick={() => { setGeneralDraft(general); setEditGeneral(true); }}>
                      <Pencil className="h-3 w-3" /> Edit
                    </Button>
                  )}
                </div>
                <div className="space-y-4">
                  {editGeneral ? (
                    <>
                      <EditField icon={<User className="h-4 w-4" />} label="Full Name" value={generalDraft.name} onChange={(v) => setGeneralDraft((p) => ({ ...p, name: v }))} />
                      <EditField icon={<Mail className="h-4 w-4" />} label="Email Address" value={generalDraft.email} onChange={(v) => setGeneralDraft((p) => ({ ...p, email: v }))} />
                      <EditField icon={<MapPin className="h-4 w-4" />} label="Location" value={generalDraft.location} onChange={(v) => setGeneralDraft((p) => ({ ...p, location: v }))} />
                    </>
                  ) : (
                    <>
                      <ProfileField icon={<User className="h-4 w-4" />} label="Full Name" value={general.name} />
                      <ProfileField icon={<Mail className="h-4 w-4" />} label="Email Address" value={general.email} />
                      <ProfileField icon={<MapPin className="h-4 w-4" />} label="Location" value={general.location} />
                    </>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Contact Information */}
            <Card className="border-cloud-border">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-sm font-semibold text-foreground">Contact Information</h3>
                  {editContact ? (
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" className="h-8 text-xs text-muted-foreground" onClick={() => { setContactDraft(contact); setEditContact(false); }}>Cancel</Button>
                      <Button size="sm" className="h-8 text-xs" onClick={() => { setContact(contactDraft); setEditContact(false); }}>Save</Button>
                    </div>
                  ) : (
                    <Button variant="ghost" size="sm" className="text-primary h-8 gap-1.5 text-xs" onClick={() => { setContactDraft(contact); setEditContact(true); }}>
                      <Pencil className="h-3 w-3" /> Edit
                    </Button>
                  )}
                </div>
                <div className="space-y-4">
                  {editContact ? (
                    <>
                      <EditField icon={<User className="h-4 w-4" />} label="Full Name" value={contactDraft.name} onChange={(v) => setContactDraft((p) => ({ ...p, name: v }))} />
                      <EditField icon={<Mail className="h-4 w-4" />} label="Email Address" value={contactDraft.email} onChange={(v) => setContactDraft((p) => ({ ...p, email: v }))} />
                      <EditField icon={<Phone className="h-4 w-4" />} label="Mobile Number" value={contactDraft.phone} onChange={(v) => setContactDraft((p) => ({ ...p, phone: v }))} />
                    </>
                  ) : (
                    <>
                      <ProfileField icon={<User className="h-4 w-4" />} label="Full Name" value={contact.name} />
                      <ProfileField icon={<Mail className="h-4 w-4" />} label="Email Address" value={contact.email} />
                      <ProfileField icon={<Phone className="h-4 w-4" />} label="Mobile Number" value={contact.phone} />
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Organization Tab */}
        <TabsContent value="organization">
          <Card className="border-cloud-border max-w-2xl">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-5">
                <h3 className="text-sm font-semibold text-foreground">Organization Details</h3>
              </div>
              <div className="space-y-4">
                <ProfileField icon={<Building2 className="h-4 w-4" />} label="Organization" value="Amadis" />
                <ProfileField icon={<MapPin className="h-4 w-4" />} label="Location" value="American Samoa" />
                <ProfileField icon={<Shield className="h-4 w-4" />} label="Persona" value="Administrator" />
                <ProfileField icon={<Mail className="h-4 w-4" />} label="Org Email" value="sree@amadisglobal.com" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Security Tab */}
        <TabsContent value="security">
          <Card className="border-cloud-border max-w-lg">
            <CardContent className="p-6">
              <div className="mb-5">
                <h3 className="text-sm font-semibold text-foreground">Change Password</h3>
                <p className="text-xs text-muted-foreground mt-1">Ensure your account stays secure by updating your password regularly.</p>
              </div>
              <div className="space-y-4">
                <PasswordField
                  label="Current Password"
                  show={showCurrent}
                  toggle={() => setShowCurrent(!showCurrent)}
                />
                <PasswordField
                  label="New Password"
                  show={showNew}
                  toggle={() => setShowNew(!showNew)}
                />
                <PasswordField
                  label="Confirm New Password"
                  show={showConfirm}
                  toggle={() => setShowConfirm(!showConfirm)}
                />
                <Button className="w-full mt-2" size="sm">
                  Update Password
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function EditField({ icon, label, value, onChange }: { icon: React.ReactNode; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg border border-primary/30 bg-primary/5">
      <span className="mt-2.5 text-primary shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <Label className="text-[11px] uppercase tracking-wider text-muted-foreground font-medium">{label}</Label>
        <Input
          className="h-8 text-sm mt-1 bg-white"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </div>
    </div>
  );
}

function ProfileField({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg bg-muted/40 border border-transparent hover:border-cloud-border transition-colors">
      <span className="mt-0.5 text-primary shrink-0">{icon}</span>
      <div className="min-w-0 flex-1">
        <span className="block text-[11px] uppercase tracking-wider text-muted-foreground font-medium">{label}</span>
        <span className="block text-sm text-foreground mt-0.5 break-all">{value}</span>
      </div>
    </div>
  );
}

function PasswordField({ label, show, toggle }: { label: string; show: boolean; toggle: () => void }) {
  return (
    <div>
      <Label className="text-xs text-muted-foreground font-medium">
        {label} <span className="text-destructive">*</span>
      </Label>
      <div className="relative mt-1.5">
        <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
        <Input type={show ? "text" : "password"} className="pl-9 pr-9 h-9 text-sm" />
        <button
          type="button"
          onClick={toggle}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        >
          {show ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  );
}
