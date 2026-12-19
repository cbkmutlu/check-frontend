<template>
   <Container
      v-bind:error="isError"
      v-bind:form="formHandler"
      v-bind:loading="isLoading"
      v-bind:validate="(valid) => !valid && snackbarStore.error(t('app.recordRequired'))"
      tabindex="0">
      <Header>
         <template v-slot:title>{{ enabled ? t("app.procedureUpdate") : t("app.procedureCreate") }}</template>
         <template v-slot:append>
            <v-btn
               v-if="enabled"
               v-bind:color="procedure.status ? undefined : 'success'"
               v-bind:disabled="isLoading || isPending"
               v-bind:text="procedure.status ? t('app.notDone') : t('app.done')"
               density="default"
               variant="tonal"
               @click="updateStatusHandler" />
            <v-btn
               v-if="enabled"
               v-bind:disabled="isLoading || isPending"
               v-bind:text="t('app.preview')"
               density="default"
               variant="tonal"
               @click="procedurePreview?.open(procedure)" />
            <v-btn
               v-bind:disabled="isLoading"
               v-bind:loading="isPending"
               v-bind:text="enabled ? t('app.update') : t('app.save')"
               type="submit"
               color="primary"
               density="default"
               variant="tonal" />
         </template>
      </Header>

      <Content>
         <template v-slot:title>{{ t("app.procedureDetail") }}</template>

         <v-card-text>
            <v-row>
               <v-col
                  cols="12"
                  lg="2"
                  sm="6">
                  <ListTitle v-bind:header="t('app.facility')" />
                  <SelectInput
                     v-model="procedure.facility"
                     v-model:filter-raw="facilityFilter"
                     v-bind:items="facilityAll"
                     v-bind:loading="facilityLoading"
                     v-bind:rules="[appRules.required()]"
                     hide-details
                     item-title="name"
                     return-object
                     @empty="facilityDialog?.open(undefined, facilityFilter)" />
               </v-col>

               <v-col
                  cols="12"
                  lg="2"
                  sm="6">
                  <ListTitle v-bind:header="t('app.unit')" />
                  <v-text-field
                     v-model="procedure.unit"
                     hide-details />
               </v-col>

               <v-col
                  cols="12"
                  lg="2"
                  sm="6">
                  <ListTitle v-bind:header="t('enum.approver', 2)" />
                  <SelectInput
                     v-model="procedure.approver_list"
                     v-model:filter-raw="employeeFilter"
                     v-bind:count="1"
                     v-bind:filter="['name', 'surname']"
                     v-bind:items="approverAll"
                     v-bind:loading="employeeLoading"
                     hide-details
                     item-title="name"
                     multiple
                     return-object
                     @empty="employeeDialog?.open(undefined, employeeFilter, EEmployeeType.approver)">
                     <template v-slot:title="{ item }">{{ item.name }} {{ item.surname }}</template>
                     <template v-slot:selection="{ item }">{{ item.name }} {{ item.surname }}</template>
                  </SelectInput>
               </v-col>

               <v-col
                  cols="12"
                  lg="2"
                  sm="6">
                  <ListTitle v-bind:header="t('app.procedureNo')" />
                  <v-text-field
                     v-model="procedure.no"
                     hide-details />
               </v-col>

               <v-col
                  cols="12"
                  lg="2"
                  sm="6">
                  <ListTitle v-bind:header="t('app.preparedBy')" />
                  <SelectInput
                     v-model="procedure.prepared_by"
                     v-model:filter-raw="employeeFilter"
                     v-bind:items="preparerAll"
                     v-bind:loading="employeeLoading"
                     hide-details
                     item-title="name"
                     return-object
                     @empty="employeeDialog?.open(undefined, employeeFilter, EEmployeeType.preparer)">
                     <template v-slot:title="{ item }">{{ item.name }} {{ item.surname }}</template>
                     <template v-slot:selection="{ item }">{{ item.name }} {{ item.surname }}</template>
                  </SelectInput>
               </v-col>

               <v-col
                  cols="12"
                  lg="2"
                  sm="6">
                  <ListTitle v-bind:header="t('app.preparedAt')" />
                  <DatePicker
                     v-model="procedure.prepared_at"
                     hide-details />
               </v-col>
            </v-row>

            <v-row>
               <v-col md="4">
                  <ListTitle v-bind:header="t('app.procedureNotes')" />
                  <v-textarea
                     v-model="procedure.notes"
                     hide-details
                     no-resize
                     rows="5" />
               </v-col>
               <v-col md="4">
                  <ListTitle v-bind:header="t('app.procedureSteps')" />
                  <v-textarea
                     v-model="procedure.steps"
                     hide-details
                     no-resize
                     rows="5" />
               </v-col>
               <v-col md="4">
                  <ListTitle v-bind:header="t('app.procedureRemoves')" />
                  <v-textarea
                     v-model="procedure.removes"
                     hide-details
                     no-resize
                     rows="5" />
               </v-col>
            </v-row>

            <v-row>
               <v-col md="6">
                  <v-card
                     v-bind:loading="hazardLoading"
                     class="border"
                     variant="text">
                     <template v-slot:subtitle>{{ t("app.hazard", 2) }}</template>

                     <template v-slot:append>
                        <v-btn
                           v-tooltip:top="t('app.showAll')"
                           density="compact"
                           icon
                           variant="plain"
                           @click="hazardExpand = !hazardExpand">
                           <ToggleIcon
                              v-bind:icon="[hazardHidden ? '$eyeOff' : '$eyeDown', '$eyeUp']"
                              v-bind:toggle="!hazardExpand" />
                        </v-btn>
                        <v-btn
                           v-tooltip:top="t('app.clear')"
                           density="compact"
                           icon="$clear"
                           variant="plain"
                           @click="hazardList = []" />
                     </template>

                     <ToggleButton
                        v-model="hazardList"
                        v-bind:items="hazardAll"
                        tooltip="description" />
                  </v-card>
               </v-col>
               <v-col md="6">
                  <v-card
                     v-bind:loading="mandatoryLoading"
                     class="border"
                     variant="text">
                     <template v-slot:subtitle>{{ t("app.mandatory", 2) }}</template>

                     <template v-slot:append>
                        <v-btn
                           v-tooltip:top="t('app.showAll')"
                           density="compact"
                           icon
                           variant="plain"
                           @click="mandatoryExpand = !mandatoryExpand">
                           <ToggleIcon
                              v-bind:icon="[mandatoryHidden ? '$eyeOff' : '$eyeDown', '$eyeUp']"
                              v-bind:toggle="!mandatoryExpand" />
                        </v-btn>
                        <v-btn
                           v-tooltip:top="t('app.clear')"
                           density="compact"
                           icon="$clear"
                           variant="plain"
                           @click="mandatoryList = []" />
                     </template>

                     <ToggleButton
                        v-model="mandatoryList"
                        v-bind:items="mandatoryAll"
                        tooltip="description" />
                  </v-card>
               </v-col>
            </v-row>
         </v-card-text>
      </Content>
      <Content>
         <template v-slot:title>{{ t("app.visualMarkings") }}</template>
         <template v-slot:append>
            <input
               class="hidden"
               type="file"
               accept="image/*"
               multiple
               ref="uploaderRef"
               @change="imageUploadHandler($event)" />
            <v-btn
               v-tooltip:top="t('app.visualCreate')"
               density="compact"
               icon="$imageAdd"
               variant="plain"
               @click="uploaderRef?.click()" />
         </template>

         <v-card-text>
            <ImageDrag
               v-model="procedure.image_list"
               class="flex flex-wrap gap-2 pt-1"
               group="procedure"
               image="thumb"
               item-key="order"
               size="186"
               @delete="imageDeleteHandler"
               @edit="imageEditHandler" />
         </v-card-text>
      </Content>

      <Content>
         <template v-slot:title>{{ t("app.directive", 2) }}</template>
         <template v-slot:append>
            <v-btn
               v-tooltip:top="t('app.directiveCreate')"
               density="compact"
               icon="$listAdd"
               variant="plain"
               @click="directiveAddHandler" />
         </template>

         <v-card-text>
            <v-skeleton-loader
               v-if="directiveLoading"
               v-bind:boilerplate="getMotionReduction()"
               type="paragraph" />
            <ListDrag
               v-model="procedure.directive_list"
               group="directive">
               <template v-slot:item="{ index }">
                  <ProcedureDirective
                     v-model:directive="procedure.directive_list[index]"
                     v-model:loading="directiveLoading"
                     v-bind:employeeDialog="employeeDialog"
                     v-bind:equipmentDialog="equipmentDialog"
                     v-bind:index="index"
                     v-bind:sourceDialog="sourceDialog"
                     @copy="directiveCopyHandler"
                     @delete="directiveDeleteHandler" />
               </template>
            </ListDrag>
         </v-card-text>
      </Content>

      <FacilityDialog ref="facilityDialog" />
      <EmployeeDialog ref="employeeDialog" />
      <EquipmentDialog ref="equipmentDialog" />
      <SourceDialog ref="sourceDialog" />
      <ProcedureImage ref="procedureImage" />
      <ProcedurePreview ref="procedurePreview" />
   </Container>
</template>

<script lang="ts" setup>
import ToggleButton from "@/components/Button/ToggleButton.vue";
import ImageDrag from "@/components/Drag/ImageDrag.vue";
import ListDrag from "@/components/Drag/ListDrag.vue";
import DatePicker from "@/components/Form/DatePicker.vue";
import SelectInput from "@/components/Form/SelectInput.vue";
import ToggleIcon from "@/components/Form/ToggleIcon.vue";
import ListTitle from "@/components/List/ListTitle.vue";
import Container from "@/components/Page/Container.vue";
import Content from "@/components/Page/Content.vue";
import Header from "@/components/Page/Header.vue";
import { useGetCompanyById } from "@/services/CompanyService";
import { IEmployee, useGetEmployeeAll } from "@/services/EmployeeService";
import { useGetFacilityAll } from "@/services/FacilityService";
import { IPictogram, useGetPictogramAll } from "@/services/PictogramService";
import {
   IProcedure,
   IProcedureDirective,
   IProcedureDirectiveStore,
   IProcedureImage,
   IProcedureImageStore,
   IProcedureStore,
   useCreateProcedure,
   useGetProcedureById,
   useUpdateProcedure,
   useUpdateProcedureStatus,
   useUploadProcedureImage
} from "@/services/ProcedureService";
const FacilityDialog = defineAsyncComponent(() => import("@/pages/Facility/FacilityDialog.vue"));
const EmployeeDialog = defineAsyncComponent(() => import("@/pages/Employee/EmployeeDialog.vue"));
const EquipmentDialog = defineAsyncComponent(() => import("@/pages/Equipment/EquipmentDialog.vue"));
const SourceDialog = defineAsyncComponent(() => import("@/pages/Source/SourceDialog.vue"));
const ProcedureDirective = defineAsyncComponent(() => import("@/pages/Procedure/ProcedureDirective.vue"));
const ProcedureImage = defineAsyncComponent(() => import("@/pages/Procedure/ProcedureImage.vue"));
const ProcedurePreview = defineAsyncComponent(() => import("@/pages/Procedure/ProcedurePreview.vue"));

// hooks
const { t } = useI18n();
const snackbarStore = useSnackbarStore();
const dataRender = useDataRender({ chunkSize: 24 });
const router = useRouter();

// states
const procedureInitial = {
   status: 0,
   image_list: [] as IProcedureImage[],
   directive_list: [] as IProcedureDirective[],
   notes: "YAPILACAK OLAN BAKIM/ONARIM/TEMİZLİK ÇALIŞMALARINDA UYGULANACAK OLAN EKED ÇALIŞMASI TALİMATI",
   steps: "1-Belirtilen KKD'leri kullanmadan çalışmaya başlamayın. 2-Alanı kontrol edin ve etkilenecek tüm personeli bilgilendirin. 3-Makineyi uygun bir şekilde kapatın. 4-Tüm enerji kaynaklarını kesin. 5-EKED aparatlarını, kilitlerini, etiketlerini takın ve uygulayın. 6-Makine ve ekipmanda muhafaza edilen artık veya kalıntı enerjiyi boşaltın. 7-Tüm enerji noktalarının enerjisinin tamamen kesildiğini doğrulayın.",
   removes: "1-Tüm araç ve ekipmanların kaldırıldığından emin olun. 2-Tüm çalışanların güvenli bir konumda olduklarını doğrulayın. 3-Enerji noktalarının kapalı (off) pozisyonunda olduklarını doğrulayın. 4-Kilitleme cihazlarını kaldırın ve makineye yeniden enerji verin. 5-Etkilenen çalışanlara bakımın tamamlandığını bildirin.",
   company_logo: ""
} as IProcedure;
const procedure = ref({ ...procedureInitial });
const procedureId = useParam("id");
const enabled = computed(() => !!procedureId.value);
const directiveLoading = ref(false);
const procedureImage = ref<InstanceType<typeof ProcedureImage>>();
const procedurePreview = ref<InstanceType<typeof ProcedurePreview>>();
const facilityFilter = ref();
const facilityDialog = ref<InstanceType<typeof FacilityDialog>>();
const employeeFilter = ref();
const employeeDialog = ref<InstanceType<typeof EmployeeDialog>>();
const equipmentDialog = ref<InstanceType<typeof EquipmentDialog>>();
const sourceDialog = ref<InstanceType<typeof SourceDialog>>();
const uploaderRef = ref<HTMLInputElement>();

const approverAll = ref([] as IEmployee[]);
const preparerAll = ref([] as IEmployee[]);

const hazardExpand = ref(false);
const hazardRaw = ref([] as IPictogram[]);
const hazardSource = computed(() => (hazardExpand.value ? hazardRaw.value : hazardRaw.value.slice(0, 10)));
const hazardAll = dataRender.render(hazardSource);
const hazardList = ref([] as number[]);
const hazardHidden = computed(() => {
   const visible = new Set(hazardSource.value.slice(0, 10).map((item) => item.id));
   return hazardList.value?.some((id: number) => !visible.has(id));
});

const mandatoryExpand = ref(false);
const mandatoryRaw = ref([] as IPictogram[]);
const mandatorySource = computed(() => (mandatoryExpand.value ? mandatoryRaw.value : mandatoryRaw.value.slice(0, 10)));
const mandatoryAll = dataRender.render(mandatorySource);
const mandatoryList = ref([] as number[]);
const mandatoryHidden = computed(() => {
   const visible = new Set(mandatorySource.value.slice(0, 10).map((item) => item.id));
   return mandatoryList.value?.some((id: number) => !visible.has(id));
});

// status
const isPending = computed(() => updatePending.value || createPending.value || uploadPending.value || updateStatusPending.value);

// services
const { isLoading, isError } = useGetProcedureById({
   enabled: enabled,
   params: {
      id: procedureId
   },
   onSuccess: (item) => {
      procedure.value = {
         ...item,
         directive_list: item.directive_list.map((directive) => ({ ...directive })),
         image_list: item.image_list.map((image) => ({ ...image }))
      };
      hazardList.value = item.pictogram_list.filter((item) => item.type === EPictogramType.hazard).map((item) => item.id);
      mandatoryList.value = item.pictogram_list.filter((item) => item.type === EPictogramType.mandatory).map((item) => item.id);
   }
});

const { mutateAsync: updateProcedure, isPending: updatePending } = useUpdateProcedure();
const { mutateAsync: createProcedure, isPending: createPending } = useCreateProcedure();
const { mutateAsync: updateProcedureStatus, isPending: updateStatusPending } = useUpdateProcedureStatus();
const { data: facilityAll, isLoading: facilityLoading } = useGetFacilityAll();
const { isLoading: employeeLoading } = useGetEmployeeAll({
   onSuccess: (items) => {
      approverAll.value = items.filter((item) => item.type === EEmployeeType.approver);
      preparerAll.value = items.filter((item) => item.type === EEmployeeType.preparer);
   }
});
const { isLoading: hazardLoading } = useGetPictogramAll({
   params: {
      type: EPictogramType.hazard
   },
   onSuccess: (list) => {
      hazardRaw.value = list;
   }
});
const { isLoading: mandatoryLoading } = useGetPictogramAll({
   params: {
      type: EPictogramType.mandatory
   },
   onSuccess: (list) => {
      mandatoryRaw.value = list;
   }
});
const { mutateAsync: uploadImage, isPending: uploadPending } = useUploadProcedureImage();

const facilityId = computed(() => !!procedure.value.facility?.id);
const companyId = computed(() => {
   return procedure.value.facility?.company_id;
});
useGetCompanyById({
   enabled: facilityId,
   params: {
      id: companyId
   },
   onSuccess: (company) => {
      procedure.value.company_logo = company.image!
   }
});

// procedure.value.company_logo =

// handlers
const directiveAddHandler = () => {
   procedure.value.directive_list.push({} as IProcedureDirective);
   directiveLoading.value = true;
};

const directiveDeleteHandler = (index: number) => {
   procedure.value.directive_list.splice(index, 1);
};

const directiveCopyHandler = (index: number) => {
   const { id, ...rest } = procedure.value.directive_list[index];
   procedure.value.directive_list.splice(index + 1, 0, { ...rest } as IProcedureDirective);
};

const imageDeleteHandler = (image: IProcedureImage) => {
   procedure.value.image_list = procedure.value.image_list.filter((item) => item !== image);
};

const imageEditHandler = async (image: IProcedureImage) => {
   try {
      const confirm = await procedureImage.value?.open(image);
      if (confirm) {
         Object.assign(image, deepValue(confirm));
      }
   } catch (error) {
      snackbarStore.error(error);
   } finally {
      procedureImage.value?.close();
   }
};

const imageUploadHandler = (event: Event) => {
   const files = (event.target as HTMLInputElement).files;
   const length = procedure.value.image_list?.length;
   if (!files) {
      return;
   }

   Array.from(files).forEach((file, index) => {
      procedure.value.image_list?.push({
         image: file,
         thumb: file,
         order: length + index
      } as IProcedureImage);
   });
};

const updateStatusHandler = () => {
   updateProcedureStatus({ id: procedure.value.id, status: !procedure.value.status });
};

const formHandler = async () => {
   const payload: IProcedureStore = {
      procedure_id: procedure.value.procedure_id,
      unit: procedure.value.unit,
      no: procedure.value.no,
      status: procedure.value.status,
      notes: procedure.value.notes,
      steps: procedure.value.steps,
      removes: procedure.value.removes,
      revised_at: procedure.value.revised_at,
      revised_by: procedure.value.revised_by,
      prepared_at: procedure.value.prepared_at,
      prepared_by: procedure.value.prepared_by?.id,
      facility_id: procedure.value.facility?.id,
      procedure_pictogram: [...hazardList.value, ...mandatoryList.value],
      procedure_approver: procedure.value.approver_list?.map((item) => item.id),
      procedure_directive: procedure.value.directive_list.map((item, index): IProcedureDirectiveStore => {
         return {
            id: item.id,
            no: item.no,
            procedure_id: procedure.value.id,
            order: index + 1,
            source_id: item.source?.id,
            application_method: item.application_method,
            control_method: item.control_method,
            directive_responsible: item.responsible_list?.map((item) => item.id),
            directive_equipment: item.equipment_list?.map((item, index) => ({ id: item.id, order: index + 1 }))
         };
      }),
      procedure_image: await Promise.all(
         (procedure.value.image_list ?? []).map(async (item, index): Promise<IProcedureImageStore> => {
            const order = index + 1;

            if (!item.id) {
               const { data: image } = await uploadImage({
                  files: [item.image]
               });

               if (item.blob) {
                  const { data: thumb } = await uploadImage({
                     files: [item.blob]
                  });
                  return { ...item, order, image: image[0], thumb: thumb[0] };
               }
               const { thumb, ...rest } = item;
               return { ...rest, order, image: image[0] };
            }

            if (item.blob) {
               const { data: thumb } = await uploadImage({
                  files: [item.blob]
               });
               return { ...item, order, thumb: thumb[0] };
            }

            const { thumb, ...rest } = item;
            return { ...rest, order };
         })
      )
   };

   try {
      if (enabled.value) {
         await updateProcedure({ ...payload, id: procedure.value.id });
         snackbarStore.success(t("app.recordUpdated"));
      } else {
         const { data } = await createProcedure(payload);
         snackbarStore.success(t("app.recordCreated"));
         router.push({ name: "procedureDetail", params: { id: data.id } });
      }
   } catch (error) {
      snackbarStore.error(error);
   }
};

function handleKeydown(e: KeyboardEvent) {
   if (!e.shiftKey) return;
   const key = e.key.toLowerCase();

   if (key === "d") {
      e.preventDefault();
      updateStatusHandler();
   }

   if (key === "s") {
      e.preventDefault();
      formHandler();
   }

   if (key === "p") {
      e.preventDefault();
      if (procedurePreview.value?.show) {
         procedurePreview.value?.print();
      } else {
         procedurePreview.value?.open(procedure.value);
      }
   }
}

onMounted(() => {
   window.addEventListener("keydown", handleKeydown);
});

onBeforeUnmount(() => {
   window.removeEventListener("keydown", handleKeydown);
});
</script>
