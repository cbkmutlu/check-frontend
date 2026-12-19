<template>
   <v-dialog
      v-model="dialog.show"
      width="800"
      @after-leave="reset()"
      @keydown.escape="close">
      <v-card>
         <v-card-text>
            <div class="mb-2 flex">
               <div class="flex flex-1 items-center gap-1">
                  <v-checkbox
                     v-model="checkbox1"
                     class="text-sm"
                     density="comfortable"
                     hide-details
                     label="Başlık" />
                  <v-checkbox
                     v-model="checkbox2"
                     class="text-sm"
                     density="comfortable"
                     hide-details
                     label="Adı Soyadı" />
                  <v-checkbox
                     v-model="checkbox3"
                     class="text-sm"
                     density="comfortable"
                     hide-details
                     label="Görevi" />
                  <NumberInput
                     v-model="imageWidth"
                     v-bind:clearable="false"
                     v-bind:fraction="0"
                     v-bind:max="100"
                     v-bind:step="5"
                     class="ms-2 max-w-36"
                     control-variant="split"
                     hide-details />
               </div>
               <div class="flex flex-auto grow-0 items-center">
                  <v-btn
                     density="comfortable"
                     icon="$print"
                     variant="text"
                     tabindex="-1"
                     @click="print" />
                  <v-btn
                     density="comfortable"
                     icon="$close"
                     variant="text"
                     tabindex="-1"
                     @click="close" />
               </div>
            </div>

            <div class="printable elevation-4 relative h-[297mm] max-w-[210mm] bg-white p-2 font-[Calibri] text-[11px] leading-3 text-black">
               <div class="header relative h-15 w-full bg-cover bg-no-repeat p-1">
                  <div class="flex h-full items-center bg-white px-4">
                     <div class="flex-1 text-2xl font-bold">Kilitleme/Etiketleme Talimatı</div>
                     <img
                        class="h-full"
                        v-bind:src="getMedia(preview.company_logo)" />
                  </div>
               </div>

               <div class="mt-1 flex gap-1">
                  <div class="flex flex-1 border-2 border-red-500">
                     <div class="flex h-18 w-3/4 flex-wrap">
                        <div class="flex h-9 w-1/2 p-1">
                           <div class="min-w-16 font-bold">Tesis</div>
                           <div>{{ preview.facility.name }}</div>
                        </div>
                        <div class="flex h-9 w-1/2 border-l-2 border-l-red-500 p-1">
                           <div class="min-w-16 font-bold">Ünite</div>
                           <div>{{ preview.unit }}</div>
                        </div>
                        <div class="flex h-9 w-full border-t-2 border-t-red-500 p-1">
                           <div class="min-w-24 font-bold">
                              Talimatın
                              <br />
                              Uygulanacağı İşler
                           </div>
                           <div>{{ preview.notes }}</div>
                        </div>
                     </div>
                     <div class="w-1/4 flex-col border-l-2 border-l-red-500 leading-[1em]">
                        <div class="flex p-1">
                           <div class="min-w-24 font-bold">Hazırlanma Tarihi</div>
                           <div>{{ preview.prepared_at ? formatDate(preview.prepared_at) : "-" }}</div>
                        </div>
                        <div class="flex p-1">
                           <div class="min-w-24 font-bold">Revizyon Tarihi</div>
                           <div>{{ preview.revised_at ? formatDate(preview.revised_at) : "-" }}</div>
                        </div>
                        <div class="flex p-1">
                           <div class="min-w-24 font-bold">Referans No</div>
                           <div>{{ preview.reference }}</div>
                        </div>
                        <div class="flex p-1">
                           <div class="min-w-24 font-bold">Talimat No</div>
                           <div>{{ preview.no }}</div>
                        </div>
                     </div>
                  </div>

                  <div class="flex min-w-19 items-center justify-center border-2 border-black">
                     <img v-bind:src="reference" />
                  </div>
               </div>

               <div class="mt-1 flex gap-1">
                  <div class="flex w-1/6 border-2 border-black">
                     <div class="flex w-1/2 items-center justify-center border-r-2 border-r-black text-5xl font-bold">
                        {{ preview.directive_list.length }}
                     </div>
                     <div class="flex w-1/2 items-center justify-center bg-red-500 text-center text-xs leading-4 text-white">Kilitleme Noktası</div>
                  </div>
                  <div class="w-5/6 border-2 border-black">
                     <div class="bg-red-500 p-1 text-center font-bold text-white">KİLİTLEME ADIMLARI</div>
                     <div class="p-1">{{ preview.steps }}</div>
                  </div>
               </div>

               <div class="mt-1 flex gap-1">
                  <div class="w-1/2 border-2 border-black">
                     <div class="bg-yellow-300 p-1 text-center font-bold">TEHLİKELER</div>
                     <div class="flex items-center justify-center gap-1 p-1">
                        <template v-for="item in warningList">
                           <v-img
                              v-bind:src="getMedia(item.image)"
                              class="max-w-6"
                              height="24"
                              width="24" />
                        </template>
                     </div>
                  </div>
                  <div class="w-1/2 border-2 border-black">
                     <div class="bg-blue-600 p-1 text-center font-bold text-white">KULLANILMASI GEREKEN KİŞİSEL KORUYUCU DONANIMLAR</div>
                     <div class="flex items-center justify-center gap-1 p-1">
                        <template v-for="item in mandatoryList">
                           <v-img
                              v-bind:src="getMedia(item.image)"
                              class="max-w-6"
                              height="24"
                              width="24" />
                        </template>
                     </div>
                  </div>
               </div>

               <div class="max-h-175 overflow-hidden">
                  <div class="mt-1 flex flex-wrap content-start justify-center border-2 border-black">
                     <template v-for="item in preview.image_list">
                        <div
                           v-bind:style="{ width: `${imageWidth}%` }"
                           class="px-0.5 py-1">
                           <v-img
                              v-bind:src="getMedia(item.thumb)"
                              @dblclick="preview.image_list = preview.image_list.filter((image) => image.id !== item.id)" />
                        </div>
                     </template>
                  </div>

                  <div class="mt-1 flex">
                     <table class="w-full border-collapse">
                        <thead>
                           <tr class="[&_th]:border-2 [&_th]:border-black [&_th]:p-1">
                              <th width="12%">Enerji Kaynağı</th>
                              <th width="18%">Sorumlu</th>
                              <th width="25%">Yöntem</th>
                              <th width="20%">Kilitleme Ekipmanı</th>
                              <th width="25%">Kontrol Yöntemi</th>
                           </tr>
                        </thead>
                        <tbody>
                           <tr
                              v-for="item in preview.directive_list"
                              v-bind:key="item.id"
                              class="[&_td]:border-2 [&_td]:border-black [&_td]:p-1">
                              <td
                                 v-bind:class="[item.source && item.source.color, { 'text-white': item.source.color !== '#FFFFFF' }]"
                                 v-bind:style="{ backgroundColor: item.source.color }">
                                 <div class="flex items-center text-center">
                                    <v-img
                                       v-bind:src="getMedia(item.source.image.replace('.invert', ''))"
                                       height="36"
                                       width="36" />
                                    <div class="flex flex-1 basis-full items-center justify-center text-base leading-none font-bold">{{ item.source.abbr }}{{ item.no }}</div>
                                 </div>
                              </td>
                              <td>
                                 <template v-for="responsible in item.responsible_list">
                                    {{ responsible.name }} {{ responsible.surname }}
                                    <br />
                                 </template>
                              </td>
                              <td>{{ item.application_method }}</td>
                              <td>
                                 <div class="flex flex-wrap items-center">
                                    <template v-for="equipment in item.equipment_list">
                                       <v-img
                                          v-bind:max-height="36"
                                          v-bind:src="getMedia(equipment.image)"
                                          v-bind:width="`${equipmentWidth}%`" />
                                    </template>
                                 </div>
                              </td>
                              <td>{{ item.control_method }}</td>
                           </tr>
                        </tbody>
                     </table>
                  </div>
               </div>

               <div class="absolute right-2 bottom-2 left-2">
                  <div class="border-2 border-black">
                     <div class="bg-green-600 p-1 text-center font-bold text-white">KİLİT ve ETİKETLERİN KALDIRILMASI</div>
                     <div class="p-1">{{ preview.removes }}</div>
                  </div>

                  <div class="mt-1 flex border-2 border-black">
                     <div class="flex-1 border-black not-first:border-l-2">
                        <div class="bg-green-600 p-1 text-center font-bold text-white">HAZIRLAYAN</div>
                        <div
                           v-if="checkbox2"
                           v-bind:class="{ 'justify-center': !checkbox1 }"
                           class="flex p-1">
                           <div
                              v-if="checkbox1"
                              class="min-w-16 flex-0 font-bold">
                              Adı Soyadı
                           </div>
                           <div>{{ preview.prepared_by.name }} {{ preview.prepared_by.surname }}</div>
                        </div>
                        <div
                           v-if="checkbox3"
                           v-bind:class="{ 'justify-center': !checkbox1 }"
                           class="flex p-1">
                           <div
                              v-if="checkbox1"
                              class="min-w-16 flex-0 font-bold">
                              Görevi
                           </div>
                           <div>{{ preview.prepared_by.title }}</div>
                        </div>
                     </div>
                     <template v-for="approver in preview.approver_list">
                        <div class="flex-1 border-black not-first:border-l-2">
                           <div class="bg-green-600 p-1 text-center font-bold text-white">ONAYLAYAN</div>
                           <div
                              v-if="checkbox2"
                              v-bind:class="{ 'justify-center': !checkbox1 }"
                              class="flex p-1">
                              <div
                                 v-if="checkbox1"
                                 class="min-w-16 flex-0 font-bold">
                                 Adı Soyadı
                              </div>
                              <div>{{ approver.name }} {{ approver.surname }}</div>
                           </div>
                           <div
                              v-if="checkbox3"
                              v-bind:class="{ 'justify-center': !checkbox1 }"
                              class="flex p-1">
                              <div
                                 v-if="checkbox1"
                                 class="min-w-16 flex-0 font-bold">
                                 Görevi
                              </div>
                              <div>{{ approver.title }}</div>
                           </div>
                        </div>
                     </template>
                  </div>
               </div>
            </div>
         </v-card-text>
      </v-card>
   </v-dialog>
</template>

<script lang="ts" setup>
import NumberInput from "@/components/Form/NumberInput.vue";
import { IProcedure } from "@/services/ProcedureService";

import QRCode from "qrcode";

// states
const dialog = ref({ ...TDialog });
const preview = ref({} as IProcedure);
const warningList = computed(() =>
   preview.value.pictogram_list
      .filter((item) => item.type === 200)
      .slice()
      .sort((a, b) => a.order - b.order)
);
const mandatoryList = computed(() =>
   preview.value.pictogram_list
      .filter((item) => item.type === 201)
      .slice()
      .sort((a, b) => a.order - b.order)
);

const checkbox1 = ref(false);
const checkbox2 = ref(true);
const checkbox3 = ref(true);

const reference = ref();
const imageWidth = ref(20);
const equipmentWidth = ref(25);
const originTitle = ref(document.title);
const dialogTitle = ref();

// handlers
const open = async (payload: IProcedure) => {
   preview.value = { ...payload };
   dialogTitle.value = payload.unit;
   reference.value = await QRCode.toDataURL(payload.reference, { width: 72 });
   dialog.value.show = true;
};

const close = () => {
   dialog.value.show = false;
   dialog.value.loading = false;
};

const reset = () => {
   document.title = originTitle.value;
   imageWidth.value = 20;
   equipmentWidth.value = 25;
   dialog.value.request = false;
};

const print = () => {
   document.title = dialogTitle.value;
   window.print();
   document.title = originTitle.value;
};

defineExpose({ open, show: computed(() => dialog.value.show), print });
</script>

<style lang="scss">
@media print {
   * {
      visibility: hidden;
      contain: unset;
   }

   @page {
      margin: 0;
      size: A4;
   }

   .printable * {
      visibility: visible;
   }

   .printable {
      visibility: visible;
      position: fixed;
      top: 0;
      left: 0;
      margin: 0;
      border: none;
      box-shadow: none;
   }
}
.header {
   background-image: url("data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiIHN0YW5kYWxvbmU9Im5vIj8+DQo8IURPQ1RZUEUgc3ZnIFBVQkxJQyAiLS8vVzNDLy9EVEQgU1ZHIDEuMS8vRU4iICJodHRwOi8vd3d3LnczLm9yZy9HcmFwaGljcy9TVkcvMS4xL0RURC9zdmcxMS5kdGQiPg0KPHN2ZyB3aWR0aD0iMTAwJSIgaGVpZ2h0PSIxMDAlIiB2aWV3Qm94PSIwIDAgMjQ4MSAzNTUiIHZlcnNpb249IjEuMSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayIgeG1sOnNwYWNlPSJwcmVzZXJ2ZSIgeG1sbnM6c2VyaWY9Imh0dHA6Ly93d3cuc2VyaWYuY29tLyIgc3R5bGU9ImZpbGwtcnVsZTpldmVub2RkO2NsaXAtcnVsZTpldmVub2RkO3N0cm9rZS1saW5lam9pbjpyb3VuZDtzdHJva2UtbWl0ZXJsaW1pdDoyOyI+DQogICAgPGcgdHJhbnNmb3JtPSJtYXRyaXgoMSwwLDAsMC45NDYzNjgsMCwwKSI+DQogICAgICAgIDxyZWN0IHg9IjAiIHk9IjAiIHdpZHRoPSIyNDgwLjMyIiBoZWlnaHQ9IjM3NC40MTEiIHN0eWxlPSJmaWxsOndoaXRlOyIvPg0KICAgIDwvZz4NCiAgICA8ZyB0cmFuc2Zvcm09Im1hdHJpeCgwLjYyNzM2LC0wLjYyNzM2LDEuMDcwNzEsMS4wNzA3MSwtNDQuMDQ4NCw0NC4wNDg0KSI+DQogICAgICAgIDxyZWN0IHg9IjcwLjIxMiIgeT0iMCIgd2lkdGg9IjM5LjkzNyIgaGVpZ2h0PSIzNTQuMzMxIiBzdHlsZT0iZmlsbDpyZ2IoMjE4LDMzLDQwKTsiLz4NCiAgICA8L2c+DQogICAgPGcgdHJhbnNmb3JtPSJtYXRyaXgoMC42MjczNiwtMC42MjczNiwxLjA3MDcxLDEuMDcwNzEsNTUuOTUxNiw0NC4wNDg0KSI+DQogICAgICAgIDxyZWN0IHg9IjcwLjIxMiIgeT0iMCIgd2lkdGg9IjM5LjkzNyIgaGVpZ2h0PSIzNTQuMzMxIiBzdHlsZT0iZmlsbDpyZ2IoMjE4LDMzLDQwKTsiLz4NCiAgICA8L2c+DQogICAgPGcgdHJhbnNmb3JtPSJtYXRyaXgoMC42MjczNiwtMC42MjczNiwxLjA3MDcxLDEuMDcwNzEsMTU1Ljk1Miw0NC4wNDg0KSI+DQogICAgICAgIDxyZWN0IHg9IjcwLjIxMiIgeT0iMCIgd2lkdGg9IjM5LjkzNyIgaGVpZ2h0PSIzNTQuMzMxIiBzdHlsZT0iZmlsbDpyZ2IoMjE4LDMzLDQwKTsiLz4NCiAgICA8L2c+DQogICAgPGcgdHJhbnNmb3JtPSJtYXRyaXgoMC42MjczNiwtMC42MjczNiwxLjA3MDcxLDEuMDcwNzEsMjU1Ljk1Miw0NC4wNDg0KSI+DQogICAgICAgIDxyZWN0IHg9IjcwLjIxMiIgeT0iMCIgd2lkdGg9IjM5LjkzNyIgaGVpZ2h0PSIzNTQuMzMxIiBzdHlsZT0iZmlsbDpyZ2IoMjE4LDMzLDQwKTsiLz4NCiAgICA8L2c+DQogICAgPGcgdHJhbnNmb3JtPSJtYXRyaXgoMC42MjczNiwtMC42MjczNiwxLjA3MDcxLDEuMDcwNzEsLTQ0NC4wNDgsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLC0zNDQuMDQ4LDQ0LjA0ODQpIj4NCiAgICAgICAgPHJlY3QgeD0iNzAuMjEyIiB5PSIwIiB3aWR0aD0iMzkuOTM3IiBoZWlnaHQ9IjM1NC4zMzEiIHN0eWxlPSJmaWxsOnJnYigyMTgsMzMsNDApOyIvPg0KICAgIDwvZz4NCiAgICA8ZyB0cmFuc2Zvcm09Im1hdHJpeCgwLjYyNzM2LC0wLjYyNzM2LDEuMDcwNzEsMS4wNzA3MSwtMjQ0LjA0OCw0NC4wNDg0KSI+DQogICAgICAgIDxyZWN0IHg9IjcwLjIxMiIgeT0iMCIgd2lkdGg9IjM5LjkzNyIgaGVpZ2h0PSIzNTQuMzMxIiBzdHlsZT0iZmlsbDpyZ2IoMjE4LDMzLDQwKTsiLz4NCiAgICA8L2c+DQogICAgPGcgdHJhbnNmb3JtPSJtYXRyaXgoMC42MjczNiwtMC42MjczNiwxLjA3MDcxLDEuMDcwNzEsLTE0NC4wNDgsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDM1NS45NTIsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDQ1NS45NTIsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDU1NS45NTIsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDY1NS45NTIsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDc1NS45NTIsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDg1NS45NTIsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDk1NS45NTIsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDEwNTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDExNTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDEyNTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDEzNTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDE0NTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDE1NTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDE2NTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDE3NTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDE4NTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDE5NTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDE2NTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDE3NTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDE4NTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDE5NTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDIwNTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDIxNTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDIyNTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDAuNjI3MzYsLTAuNjI3MzYsMS4wNzA3MSwxLjA3MDcxLDIzNTUuOTUsNDQuMDQ4NCkiPg0KICAgICAgICA8cmVjdCB4PSI3MC4yMTIiIHk9IjAiIHdpZHRoPSIzOS45MzciIGhlaWdodD0iMzU0LjMzMSIgc3R5bGU9ImZpbGw6cmdiKDIxOCwzMyw0MCk7Ii8+DQogICAgPC9nPg0KICAgIDxnIHRyYW5zZm9ybT0ibWF0cml4KDEsMCwwLDAuOTQ2MzY4LDIuMjczNzRlLTEzLDM1NC4zMzEpIj4NCiAgICAgICAgPHJlY3QgeD0iMCIgeT0iMCIgd2lkdGg9IjI0ODAuMzIiIGhlaWdodD0iMzc0LjQxMSIgc3R5bGU9ImZpbGw6d2hpdGU7Ii8+DQogICAgPC9nPg0KPC9zdmc+");
}
</style>
