import { useState, useRef } from "react";
import { Upload } from "lucide-react";
import Input from "./ui/Input";
import Select from "./ui/Select";
import Btn from "./ui/Btn";
import { STORE_CONFIG } from "../../data/store";

export default function ProductForm({ product, onSave, onCancel }) {
  const isEdit = !!product?.id;
  const [form, setForm] = useState({
    make:         product?.make         || "",
    model:        product?.model        || "",
    year:         product?.year         || new Date().getFullYear(),
    cat:          product?.cat          || STORE_CONFIG.categories[0]?.id || "sedan",
    condition:    product?.condition    || "new",
    mileage:      product?.mileage      || 0,
    fuel:         product?.fuel         || "Nafta",
    transmission: product?.transmission || "Manual",
    price:        product?.price        || "",
    tag:          product?.tag          || "",
    active:       product?.active       !== false,
    stock:        product?.stock        ?? 0,
    emoji:        product?.emoji        || STORE_CONFIG.emoji,
    image:        product?.image        || null,
    color:        product?.color        || "",
    doors:        product?.doors        || 5,
  });
  const [imgPreview, setImgPreview] = useState(product?.image || null);
  const fileRef = useRef();

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }));

  function handleImage(e) {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { setImgPreview(ev.target.result); set("image", ev.target.result); };
    reader.readAsDataURL(file);
  }

  function handleSubmit() {
    if (!form.make || !form.model || !form.price) return alert("Completá marca, modelo y precio");
    onSave({
      ...form,
      id: product?.id || null,
      year: Number(form.year),
      mileage: Number(form.mileage),
      price: Number(form.price),
      stock: Number(form.stock),
      doors: Number(form.doors),
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex gap-4 items-start">
        <div
          onClick={() => fileRef.current.click()}
          className="w-[100px] h-[100px] rounded-xl border-2 border-dashed border-[#333] bg-[#0a0a0a] flex items-center justify-center cursor-pointer overflow-hidden shrink-0 hover:border-[#d4a853] transition-colors duration-200"
        >
          {imgPreview ? (
            <img src={imgPreview} alt="" className="w-full h-full object-cover" />
          ) : (
            <span className="text-3xl">{form.emoji}</span>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImage} />
        <div className="flex-1 flex flex-col gap-3">
          <Btn small variant="ghost" onClick={() => fileRef.current.click()}>
            <Upload size={14} /> Subir foto
          </Btn>
          <div className="flex gap-1.5 flex-wrap">
            {STORE_CONFIG.productEmojis.map(e => (
              <button
                key={e}
                onClick={() => set("emoji", e)}
                className={`text-lg rounded-lg px-2 py-1 cursor-pointer transition-all ${
                  form.emoji === e
                    ? "bg-[#d4a853] text-[#0a0a0a]"
                    : "bg-[#1a1a1a] text-[#888] border border-[#333] hover:border-[#555]"
                }`}
              >
                {e}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input label="Marca *" value={form.make} onChange={e => set("make", e.target.value)} placeholder="Toyota" />
        <Input label="Modelo *" value={form.model} onChange={e => set("model", e.target.value)} placeholder="Corolla" />
        <Input label="Año" type="number" value={form.year} onChange={e => set("year", e.target.value)} placeholder="2024" />
        <Input label="Precio *" type="number" value={form.price} onChange={e => set("price", e.target.value)} placeholder="25900000" />
        <Input label="Kilometraje" type="number" value={form.mileage} onChange={e => set("mileage", e.target.value)} placeholder="0" />
        <Input label="Stock (unidades)" type="number" min="0" value={form.stock} onChange={e => set("stock", e.target.value)} placeholder="1" />
        <Input label="Color" value={form.color} onChange={e => set("color", e.target.value)} placeholder="Blanco Perlado" />
        <Input label="Puertas" type="number" min="1" max="7" value={form.doors} onChange={e => set("doors", e.target.value)} placeholder="5" />
        <Select label="Tipo" value={form.cat} onChange={e => set("cat", e.target.value)}>
          {STORE_CONFIG.categories.map(c => (
            <option key={c.id} value={c.id}>{c.labelPlural}</option>
          ))}
        </Select>
        <Select label="Condición" value={form.condition} onChange={e => set("condition", e.target.value)}>
          {STORE_CONFIG.conditions.map(c => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </Select>
        <Select label="Combustible" value={form.fuel} onChange={e => set("fuel", e.target.value)}>
          {STORE_CONFIG.fuelTypes.map(f => (
            <option key={f} value={f}>{f}</option>
          ))}
        </Select>
        <Select label="Transmisión" value={form.transmission} onChange={e => set("transmission", e.target.value)}>
          {STORE_CONFIG.transmissions.map(t => (
            <option key={t} value={t}>{t}</option>
          ))}
        </Select>
        <Input label="Tag (etiqueta)" value={form.tag} onChange={e => set("tag", e.target.value)} placeholder="Nuevo, Oferta, Destacado…" />
        <div className="flex flex-col gap-1.5">
          <label className="text-[11px] font-bold text-[#888] uppercase tracking-[0.05em]">Estado</label>
          <div className="flex gap-2 mt-0.5">
            {[true, false].map(v => (
              <button
                key={String(v)}
                onClick={() => set("active", v)}
                className={`flex-1 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-all ${
                  form.active === v
                    ? "bg-[#d4a853] text-[#0a0a0a]"
                    : "bg-[#1a1a1a] text-[#888] border border-[#333] hover:border-[#555]"
                }`}
              >
                {v ? "✓ Activo" : "✗ Oculto"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-2 justify-end pt-3 border-t border-[#222]">
        <Btn variant="ghost" onClick={onCancel}>Cancelar</Btn>
        <Btn onClick={handleSubmit}>{isEdit ? "Guardar cambios" : "Crear vehículo"}</Btn>
      </div>
    </div>
  );
}
